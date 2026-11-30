#!/usr/bin/env node
/**
 * Relatório da busca interna do site, a partir do log do Cloud Run.
 *
 * Uso:
 *   node scripts/relatorio-busca.mjs            (últimos 30 dias)
 *   node scripts/relatorio-busca.mjs --dias 7
 *   node scripts/relatorio-busca.mjs --arquivo logs.json   (saída salva do gcloud)
 *
 * Só lê. Precisa do gcloud logado numa conta com acesso de leitura ao log do
 * projeto. O log só tem palavras da lista fechada (shared/searchVocabulary.ts),
 * códigos AR-xx e contagens: nenhum IP, nome ou texto livre.
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const PROJECT_ID = process.env.PROJECT_ID ?? "site-dr-felipe-bulhoes";
const SERVICE_NAME = process.env.SERVICE_NAME ?? "dr-felipe-site-production";

const args = process.argv.slice(2);
const arg = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const dias = Number(arg("--dias") ?? 30);

const quote = (v) => (process.platform === "win32" ? `"${v}"` : v);

function readEntries() {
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
          `--freshness=${dias}d`,
          "--limit=20000",
          "--format=json",
        ],
        { encoding: "utf8", maxBuffer: 256 * 1024 * 1024, shell: process.platform === "win32" }
      );
  return JSON.parse(raw || "[]")
    .map((e) => e.jsonPayload ?? e)
    .filter((p) => p && p.message === "site_search");
}

const count = (map, key, n = 1) => map.set(key, (map.get(key) ?? 0) + n);
const top = (map, limit = 15) => [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit);
const pct = (n, total) => (total ? `${Math.round((100 * n) / total)}%` : "0%");

const entries = readEntries();
// Registros antigos (antes da lista fechada) não têm "acao": contam como busca.
const buscas = entries.filter((e) => (e.acao ?? "busca") === "busca");
const abriu = entries.filter((e) => e.acao === "abriu");
const whatsapp = entries.filter((e) => e.acao === "whatsapp");

const termos = new Map();
const lacunas = new Map();
const intencao = new Map();
const temas = new Map();
const mudancas = new Map();
let foraDaLista = 0;
for (const e of buscas) {
  for (const t of e.termos ?? []) count(termos, t);
  if (e.resultados === "nao") for (const t of e.termos ?? []) count(lacunas, t);
  if (!(e.termos ?? []).length) foraDaLista++;
  count(intencao, e.intencao ?? "informacao");
  count(temas, e.tema);
  if (e.origem && e.origem !== "AR-00" && e.tema !== "AR-00" && e.origem !== e.tema) count(mudancas, `${e.origem} → ${e.tema}`);
}
const whatsPorTema = new Map();
for (const e of whatsapp) count(whatsPorTema, e.tema);

const semResultado = buscas.filter((e) => e.resultados === "nao").length;
const linhas = (rows, fmt) => (rows.length ? rows.map(fmt).join("\n") : "- (nada ainda)");

console.log(`# Busca no site: últimos ${dias} dias

- Buscas: ${buscas.length}
- Abriram uma página pela busca: ${abriu.length} (${pct(abriu.length, buscas.length)})
- Chamaram no WhatsApp pela busca: ${whatsapp.length} (${pct(whatsapp.length, buscas.length)})
- Sem nenhuma página encontrada: ${semResultado} (${pct(semResultado, buscas.length)})
- Só com palavras fora da lista: ${foraDaLista} (${pct(foraDaLista, buscas.length)})

## Fase de decisão (intenção)
${linhas(top(intencao), ([k, n]) => `- ${k}: ${n} (${pct(n, buscas.length)})`)}

## Palavras mais buscadas
${linhas(top(termos, 20), ([k, n]) => `- ${k}: ${n}`)}

## Assuntos que faltam no site (buscas sem resultado)
${linhas(top(lacunas), ([k, n]) => `- ${k}: ${n}`)}

## Assunto achado (código AR, ver brand_kit/LEGENDA-CODIGOS-WHATSAPP.md)
${linhas(top(temas), ([k, n]) => `- ${k}: ${n}`)}

## Quem estava num assunto e buscou outro
${linhas(top(mudancas), ([k, n]) => `- ${k}: ${n}`)}

## WhatsApp pela busca, por assunto
${linhas(top(whatsPorTema), ([k, n]) => `- ${k}: ${n}`)}
`);
