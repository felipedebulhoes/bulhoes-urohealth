import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(__dirname, "..");
const read = (p: string) => readFileSync(resolve(root, p), "utf8");

describe("Locais depois da troca de 10/12/2026 (Clinovi sai, CULT Clinic Vila Olímpia entra)", () => {
  it("um só emissor de MedicalClinic por @id: os locais fixos no index.html não saem de novo pelo componente", () => {
    const index = read("client/index.html");
    const schema = read("client/src/components/SchemaMarkup.tsx");
    for (const slug of ["campinas-day-hospital", "cult-med-vila-olimpia", "cemed-sao-luiz-campinas"]) {
      expect(index).toContain(`https://felipebulhoes.com/local/${slug}#clinica`);
      expect(schema).toContain(`"${slug}"`);
    }
    expect(schema).toContain("CLINICS_IN_INDEX_HTML.has(slug)");
    expect(schema).not.toMatch(/"OpeningHoursSpecification",\s*"description"/);
  });

  it("o Physician informa a área atendida (São Paulo, Campinas e Brasil pela teleconsulta)", () => {
    const index = read("client/index.html");
    expect(index).toContain('"areaServed"');
    expect(index).toContain('{"@type": "City", "name": "São Paulo"}');
    expect(index).toContain('{"@type": "City", "name": "Campinas"}');
  });

  it("textos públicos não citam locais encerrados nem contam quatro locais", () => {
    const files = [
      "client/public/llms.txt",
      "scripts/prerender.mjs",
      "client/src/pages/NotFound.tsx",
      "client/src/pages/Consultorios.tsx",
      "client/src/components/LocationCardsSection.tsx",
      "client/src/components/LocationSection.tsx",
      "client/src/components/Footer.tsx",
    ];
    for (const f of files) {
      const text = read(f);
      expect(text, f).not.toMatch(/clinovi|moema|pinheiros|av\. paulista|são bernardo|\bABC\b/i);
      expect(text, f).not.toMatch(/quatro locais/i);
    }
    const llms = read("client/public/llms.txt");
    expect(llms).toContain("CULT Clinic Vila Olímpia");
    expect(llms).toContain("Segundas e quartas, 14h às 20h");
  });

  it("o guia em PDF não cita mais Av. Paulista nem Pinheiros como consultório", () => {
    const gen = read("scripts/generate-playbooks-pdf.mjs");
    expect(gen).not.toContain("Av. Paulista e Pinheiros");
  });

  it("o artigo antigo de São Paulo (Paulista/Moema) segue com 301, agora para /urologista-sao-paulo", () => {
    const prod = read("server/production.ts");
    expect(prod).toContain('"/blog/urologista-sao-paulo-paulista-moema": "/urologista-sao-paulo"');
    expect(prod).toContain('"/local/clinovi-paulista": "/local/cult-med-vila-olimpia"');
    expect(prod).toContain('"/urologista-moema": "/urologista-sao-paulo"');
  });
  it("os PDFs antigos de marca, que citavam a Clinovi, saíram do site público", () => {
    for (const f of ["brand-card", "guia-paleta-de-cores", "guia-stories-destaques", "manual-identidade-visual"]) {
      expect(existsSync(resolve(root, `client/public/brand/${f}.pdf`)), f).toBe(false);
    }
  });
});