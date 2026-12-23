import { describe, expect, it } from "vitest";
// @ts-ignore: módulo .mjs do build, sem tipos
import { INTERFACE_LINES, SIGNATURE_LINE, stripInterfaceLines } from "../scripts/llms-text.mjs";

describe("texto do llms-full.txt", () => {
  it("tira as linhas de interface e guarda o conteúdo", () => {
    const text = stripInterfaceLines(
      ["# Vasectomia", ...INTERFACE_LINES, "Texto do guia.", "#### Referências", "1. AUA 2026."].join("\n")
    );

    expect(text).toBe(["# Vasectomia", "Texto do guia.", "#### Referências", "1. AUA 2026."].join("\n"));
    for (const line of INTERFACE_LINES) expect(text.split("\n")).not.toContain(line);
    const kept = "Falar no WhatsApp com a equipe\n### Guia educativo de próstata";
    expect(stripInterfaceLines(kept)).toBe(kept);
  });

  it("guarda a assinatura clínica uma vez por página", () => {
    const text = stripInterfaceLines(["Início", SIGNATURE_LINE, "Meio", SIGNATURE_LINE, "Fim"].join("\n"));

    expect(text.split("\n").filter((line: string) => line === SIGNATURE_LINE)).toHaveLength(1);
    expect(text).toContain("Meio");
  });
});
