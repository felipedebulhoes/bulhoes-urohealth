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

  it.each([
    "/estetica-intima-masculina",
    "/educativo/engrossamento-peniano",
    "/educativo/exame-prostata",
    "/educativo/hipogonadismo",
    "/blog/ejaculacao-precoce-causas-e-tratamentos",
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
