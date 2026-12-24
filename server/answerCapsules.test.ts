import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { getPageMetadata } from "../shared/pageMetadata";

// Cápsulas de resposta (pergunta em H2 + resposta curta, sem link) das páginas
// que estavam entre a posição 5 e 20 do Google em 12/2026.
const PAGES = [
  "client/src/pages/EsteticaIntimaMasculina.tsx",
  "client/src/pages/EngrossamentoPeniano.tsx",
  "client/src/pages/ExameProstata.tsx",
  "client/src/pages/Hipogonadismo.tsx",
  "client/src/pages/Urodinamica.tsx",
  "client/src/pages/Vasectomia.tsx",
  "client/src/pages/ProtesePeniana.tsx",
  "client/src/pages/BiopsiaProstata.tsx",
  "client/src/pages/LitotripsieLaser.tsx",
  "client/src/pages/DoencaPeyronie.tsx",
  "client/src/pages/InfeccaoUrinaria.tsx",
  "client/src/pages/CalculosRenais.tsx",
  "client/src/pages/DisfuncaoEretil.tsx",
  "client/src/pages/CancerProstata.tsx",
  "client/src/pages/SindromeMetabolica.tsx",
  "client/src/pages/VasectomiaSemBisturi.tsx",
  "client/src/pages/AvaliacaoUrodinamica.tsx",
  "client/src/pages/OrientacoesPosOperatorias.tsx",
  "client/src/pages/ProcedimentosAndrologicos.tsx",
  "client/src/pages/LitotripsiaCalculoRenal.tsx",
  "client/src/pages/CirurgiasMinimamenteInvasivas.tsx",
];

// Artigos do blog que começam pela pergunta e pela resposta curta.
const BLOG_CAPSULES: [string, string][] = [
  ["client/src/lib/blogPostsTemas.ts", "Fimose em adulto é normal?"],
  ["client/src/lib/blogData.ts", "Qual é o médico da saúde do homem?"],
  ["client/src/lib/blogPostsTemas.ts", "O que é prostatite?"],
  ["client/src/lib/blogData.ts", "Como é feita a vasectomia em Campinas?"],
  ["client/src/lib/blogData.ts", "Quais são os medicamentos para HPB?"],
  ["client/src/lib/blogPostsTemas.ts", "O que é estenose de uretra?"],
  ["client/src/lib/blogPostsTemas.ts", "Estenose de uretra tem cura?"],
];

function leadsOf(file: string): string[] {
  const src = readFileSync(resolve(__dirname, "..", file), "utf-8");
  return [...src.matchAll(/answerLead(?:=|:\s*)\s*"([^"]+)"/g)].map((m) => m[1]);
}

describe("cápsulas de resposta", () => {
  it.each(PAGES)("%s tem pergunta e resposta de 120 a 150 caracteres, sem link", (file) => {
    const src = readFileSync(resolve(__dirname, "..", file), "utf-8");
    expect(src).toMatch(/answerQuestion(?:=|:\s*)\s*"[^"]+\?"/);
    const leads = leadsOf(file);
    expect(leads).toHaveLength(1);
    const [lead] = leads;
    expect(lead.length).toBeGreaterThanOrEqual(120);
    expect(lead.length).toBeLessThanOrEqual(150);
    expect(lead).not.toMatch(/https?:|\/[a-z-]+\//);
  });

  it("o artigo de ejaculação precoce começa pela pergunta e pela resposta curta", () => {
    const src = readFileSync(resolve(__dirname, "../client/src/lib/blogPostsTemas.ts"), "utf-8");
    const m = src.match(/## Ejaculação precoce tem cura\?\r?\n\r?\n([^\r\n]+)\r?\n/);
    expect(m).not.toBeNull();
    expect(m![1].length).toBeGreaterThanOrEqual(120);
    expect(m![1].length).toBeLessThanOrEqual(150);
  });

  it.each(BLOG_CAPSULES)("%s começa o artigo com \"%s\" e a resposta curta", (file, question) => {
    const src = readFileSync(resolve(__dirname, "..", file), "utf-8");
    const escaped = question.replace(/[?]/g, "\\?");
    const m = src.match(new RegExp(`## ${escaped}\\r?\\n\\r?\\n([^\\r\\n]+)\\r?\\n`));
    expect(m).not.toBeNull();
    expect(m![1].length).toBeGreaterThanOrEqual(120);
    expect(m![1].length).toBeLessThanOrEqual(150);
  });

  it.each([
    "/educativo/urodinamica",
    "/educativo/vasectomia",
    "/educativo/protese-peniana",
    "/blog/fimose-em-adultos-e-criancas-tratamento",
    "/blog/urologista-medico-do-homem-desde-jovem",
    "/estetica-intima-masculina",
    "/educativo/engrossamento-peniano",
    "/educativo/exame-prostata",
    "/educativo/hipogonadismo",
    "/blog/ejaculacao-precoce-causas-e-tratamentos",
    "/educativo/doenca-peyronie",
    "/blog/prostatite-aguda-cronica-dor-pelvica",
    "/preenchimento-peniano",
    "/preenchimento-peniano-sao-paulo",
    "/educativo/biopsia-prostata",
    "/educativo/litotripsia-laser",
    "/disfuncao-eretil-campinas",
    "/urologista-campinas",
    "/litotripsia-calculo-renal",
    "/educativo/sindrome-metabolica",
    "/vasectomia-sem-bisturi",
    "/avaliacao-urodinamica",
    "/blog/vasectomia-campinas-guia-completo",
    "/blog/hiperplasia-prostatica-benigna-tratamentos-modernos",
    "/blog/estenose-de-uretra-sintomas-tratamento",
    "/educativo/orientacoes-pos-operatorias",
    "/educativo/cirurgias-minimamente-invasivas",
    "/educativo/procedimentos-andrologicos",
    "/educativo/calculos-renais",
    "/blog/psa-rastreamento-cancer-prostata-2026",
    "/blog/quando-procurar-urologista",
    "/blog/incontinencia-urinaria-pos-prostatectomia",
  ])("%s tem título e descrição dentro do limite do Google", (path) => {
    const meta = getPageMetadata(path);
    expect(meta.title.length).toBeLessThanOrEqual(65);
    expect(meta.description.length).toBeLessThanOrEqual(160);
  });

  it("o artigo de ejaculação precoce usa o título em forma de pergunta", () => {
    expect(getPageMetadata("/blog/ejaculacao-precoce-causas-e-tratamentos").title).toBe(
      "Ejaculação precoce tem cura? Causas e tratamento",
    );
  });
});
