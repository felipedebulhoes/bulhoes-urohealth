#!/usr/bin/env node
/**
 * Relatório da busca interna do site, a partir do log do Cloud Run.
 *
 * Uso:
 *   node scripts/relatorio-busca.mjs                      (últimos 30 dias, só mostra)
 *   node scripts/relatorio-busca.mjs --dias 7
 *   node scripts/relatorio-busca.mjs --arquivo logs.json  (saída salva do gcloud)
 *   node scripts/relatorio-busca.mjs --salvar <pasta> --dias 7
 *
 * Com --salvar, os registros dos últimos 30 dias entram (sem repetir) em
 * <pasta>/registros.jsonl, porque o Google apaga o log depois de 30 dias; o
 * relatório da semana e o acumulado desde o começo vão para
 * <pasta>/relatorio-AAAA-MM-DD.md.
 *
 * Só lê o Google. Precisa do gcloud logado numa conta com leitura do log do
 * projeto. O log só tem palavras da lista fechada (shared/searchVocabulary.ts),
 * códigos AR-xx e contagens: nenhum IP, nome ou texto livre.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const PROJECT_ID = process.env.PROJECT_ID ?? "site-dr-felipe-bulhoes";
const SERVICE_NAME = process.env.SERVICE_NAME ?? "dr-felipe-site-production";
const LOG_RETENTION_DAYS = 30;

const args = process.argv.slice(2);
const arg = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const saveDir = arg("--salvar");
const dias = Number(arg("--dias") ?? (saveDir ? 7 : 30));

const quote = (v) => (process.platform === "win32" ? `"${v}"` : v);

/** Lê o log: { id, data, ...registro }. */
function readLog(freshnessDays) {
  const file = arg("--arquivo");
  const raw = file
    ? readFileSync(file, "utf8")
    : execFileSync(
        "gcloud",
        [
          "logging",
          "read",
          // Sem aspas internas: no Windows o gcloud roda pelo cmd, que quebraria o filtro.
          quote(`resource.type=cloud_run_revision AND resource.labels.service_name=${SERVICE_NAME} AND jsonPayload.message=site_search`),
          `--project=${PROJECT_ID}`,
          `--freshness=${freshnessDays}d`,
          "--limit=50000",
          "--format=json",
        ],
        { encoding: "utf8", maxBuffer: 512 * 1024 * 1024, shell: process.platform === "win32" }
      );
  return JSON.parse(raw || "[]")
    .filter((e) => (e.jsonPayload ?? e)?.message === "site_search")
    .map((e, i) => {
      const p = e.jsonPayload ?? e;
      return {
        id: e.insertId ?? p.id ?? `${e.timestamp ?? p.data}-${i}`,
        data: e.timestamp ?? p.data ?? new Date().toISOString(),
        acao: p.acao ?? "busca",
        tema: p.tema ?? "AR-00",
        origem: p.origem ?? "AR-00",
        resultados: p.resultados ?? "sim",
        termos: Array.isArray(p.termos) ? p.termos : [],
        outros: p.outros ?? 0,
        intencao: p.intencao ?? "informacao",
      };
    });
}

/** Junta os registros novos ao arquivo acumulado, sem repetir. */
function accumulate(dir, fresh) {
  mkdirSync(dir, { recursive: true });
  const file = join(dir, "registros.jsonl");
  const stored = existsSync(file)
    ? readFileSync(file, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l))
    : [];
  const seen = new Set(stored.map((r) => r.id));
  const added = fresh.filter((r) => !seen.has(r.id));
  const all = [...stored, ...added].sort((a, b) => a.data.localeCompare(b.data));
  writeFileSync(file, all.map((r) => JSON.stringify(r)).join("\n") + (all.length ? "\n" : ""));
  return { all, added: added.length };
}

const count = (map, key, n = 1) => map.set(key, (map.get(key) ?? 0) + n);
const top = (map, limit = 15) => [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit);
const pct = (n, total) => (total ? `${Math.round((100 * n) / total)}%` : "0%");
const linhas = (rows, fmt) => (rows.length ? rows.map(fmt).join("\n") : "- (nada ainda)");

function summarize(entries, titulo) {
  const buscas = entries.filter((e) => e.acao === "busca");
  const abriu = entries.filter((e) => e.acao === "abriu");
  const whatsapp = entries.filter((e) => e.acao === "whatsapp");
  const termos = new Map();
  const lacunas = new Map();
  const intencao = new Map();
  const temas = new Map();
  const mudancas = new Map();
  const decisao = new Map();
  let foraDaLista = 0;
  for (const e of buscas) {
    for (const t of e.termos) count(termos, t);
    if (e.resultados === "nao") for (const t of e.termos) count(lacunas, t);
    if (!e.termos.length) foraDaLista++;
    count(intencao, e.intencao);
    count(temas, e.tema);
    if (e.intencao === "preco" || e.intencao === "agendar") count(decisao, e.tema);
    if (e.origem !== "AR-00" && e.tema !== "AR-00" && e.origem !== e.tema) count(mudancas, `${e.origem} → ${e.tema}`);
  }
  const whatsPorTema = new Map();
  for (const e of whatsapp) count(whatsPorTema, e.tema);
  const semResultado = buscas.filter((e) => e.resultados === "nao").length;

  return `## ${titulo}

- Buscas: ${buscas.length}
- Abriram uma página pela busca: ${abriu.length} (${pct(abriu.length, buscas.length)})
- Chamaram no WhatsApp pela busca: ${whatsapp.length} (${pct(whatsapp.length, buscas.length)})
- Sem nenhuma página encontrada: ${semResultado} (${pct(semResultado, buscas.length)})
- Só com palavras fora da lista: ${foraDaLista} (${pct(foraDaLista, buscas.length)})

### Fase de decisão (intenção)
${linhas(top(intencao), ([k, n]) => `- ${k}: ${n} (${pct(n, buscas.length)})`)}

### Assuntos de quem está decidindo (preço ou agendar)
${linhas(top(decisao), ([k, n]) => `- ${k}: ${n}`)}

### Palavras mais buscadas
${linhas(top(termos, 20), ([k, n]) => `- ${k}: ${n}`)}

### Assuntos que faltam no site (buscas sem resultado)
${linhas(top(lacunas), ([k, n]) => `- ${k}: ${n}`)}

### Assunto achado (código AR, ver brand_kit/LEGENDA-CODIGOS-WHATSAPP.md)
${linhas(top(temas), ([k, n]) => `- ${k}: ${n}`)}

### Quem estava num assunto e buscou outro
${linhas(top(mudancas), ([k, n]) => `- ${k}: ${n}`)}

### WhatsApp pela busca, por assunto
${linhas(top(whatsPorTema), ([k, n]) => `- ${k}: ${n}`)}
`;
}

const since = (days) => new Date(Date.now() - days * 86400000).toISOString();

if (saveDir) {
  const { all, added } = accumulate(saveDir, readLog(LOG_RETENTION_DAYS));
  const hoje = new Date().toISOString().slice(0, 10);
  const periodo = all.filter((r) => r.data >= since(dias));
  const inicio = all[0]?.data.slice(0, 10) ?? hoje;
  const report = `# Busca no site: relatório de ${hoje}

Registros guardados: ${all.length} (${added} novos nesta leitura), desde ${inicio}.

${summarize(periodo, `Últimos ${dias} dias`)}
${summarize(all, `Acumulado desde ${inicio}`)}`;
  const out = join(saveDir, `relatorio-${hoje}.md`);
  writeFileSync(out, report);
  console.log(report);
  console.log(`\nSalvo em ${out}`);
} else {
  const entries = readLog(dias);
  console.log(`# Busca no site\n\n${summarize(entries, `Últimos ${dias} dias`)}`);
}
