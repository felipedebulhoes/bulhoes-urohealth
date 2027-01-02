import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// Valor da consulta: R$ 850, com sinal de R$ 300 e R$ 550 no dia.
// O texto se repete em várias páginas; este teste evita que uma fique para trás.
const root = path.resolve(import.meta.dirname, "..");

function files(target: string): string[] {
  const full = path.join(root, target);
  if (fs.statSync(full).isFile()) return [full];
  return fs
    .readdirSync(full, { recursive: true, encoding: "utf-8" })
    .filter(name => /\.(ts|tsx)$/.test(name))
    .map(name => path.join(full, name));
}

const sources = ["client/src", "shared", "client/public/llms.txt", "client/index.html"]
  .flatMap(files)
  .map(file => ({
    name: path.relative(root, file).replaceAll("\\", "/"),
    text: fs.readFileSync(file, "utf-8"),
  }));

describe("valor da consulta", () => {
  it("não deixa o valor antigo em nenhuma página", () => {
    const old = sources
      .filter(({ text }) => /R\$(\s|&nbsp;)*(1\.?000(?!\.?\d)|700(?![.\d]))|\b1\.000 reais|\bmil reais/i.test(text))
      .map(({ name }) => name);
    expect(old).toEqual([]);
  });

  it.each([
    "client/public/llms.txt",
    "client/src/components/FAQSection.tsx",
    "client/src/components/LocationSection.tsx",
    "client/src/pages/Consulta.tsx",
    "client/src/pages/EngrossamentoPeniano.tsx",
    "client/src/pages/EsteticaIntimaMasculina.tsx",
    "client/src/pages/SaoPauloPages.tsx",
    "shared/pageMetadata.ts",
  ])("mostra R$ 850 em %s", name => {
    expect(sources.find(source => source.name === name)?.text).toContain("R$ 850");
  });
});
