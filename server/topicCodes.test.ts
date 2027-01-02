import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { GENERAL_TOPIC, TOPIC_CODES, topicForPath, withTopicRef } from "../shared/topicCodes";
import { ORIGIN_CODES } from "../shared/trafficOrigin";
import { getWhatsAppUrl, isIntimateTopic } from "../client/src/lib/tracking";

describe("códigos de assunto do WhatsApp (Ref: AR-xx)", () => {
  it.each([
    ["/preenchimento-peniano", "AR-01"],
    ["/educativo/engrossamento-peniano", "AR-01"],
    ["/estetica-intima-masculina", "AR-02"],
    ["/educativo/doenca-peyronie", "AR-02"],
    ["/andrologia-performance-masculina", "AR-03"],
    ["/educativo/disfuncao-eretil", "AR-03"],
    ["/blog/ejaculacao-precoce-causas-e-tratamentos", "AR-03"],
    ["/vasectomia-sem-bisturi", "AR-04"],
    ["/blog/vasectomia-campinas-guia-completo", "AR-04"],
    ["/saude-da-prostata", "AR-05"],
    ["/educativo/hiperplasia-prostatica", "AR-05"],
    ["/educativo/biopsia-prostata", "AR-05"],
    ["/litotripsia-calculo-renal", "AR-06"],
    ["/blog/pedra-no-rim-o-que-fazer", "AR-06"],
    ["/avaliacao-urodinamica", "AR-07"],
    ["/blog/incontinencia-urinaria-pos-prostatectomia", "AR-07"],
    ["/cirurgia-robotica-urologia", "AR-08"],
    ["/uro-oncologia", "AR-09"],
    ["/educativo/cancer-bexiga", "AR-09"],
    ["/educativo/tratamento-cancer-prostata", "AR-09"],
    ["/educativo/varicocele", "AR-10"],
    ["/educativo/infeccao-urinaria", "AR-11"],
    ["/blog/ists-e-hpv-no-homem-prevencao-e-tratamento", "AR-11"],
    ["/guia-glp1", "AR-12"],
    ["/educativo/orientacoes-pos-operatorias", "AR-13"],
    ["/", "AR-00"],
    ["/consulta", "AR-00"],
    ["/local/cult-med-vila-olimpia", "AR-00"],
  ])("%s recebe %s", (path, code) => {
    expect(topicForPath(path).code).toBe(code);
  });

  it("mantém os códigos que o site já usava (AR-01 a AR-09)", () => {
    const template = readFileSync("client/src/components/AreaLandingPageTemplate.tsx", "utf8");
    for (const [slug, code] of template.matchAll(/"([a-z-]+)": "(AR-\d{2})"/g).map(m => [m[1], m[2]])) {
      expect(topicForPath(`/${slug}`).code).toBe(code);
    }
  });

  it("os códigos são únicos e neutros (sem tema no código)", () => {
    const codes = [GENERAL_TOPIC, ...TOPIC_CODES].map(t => t.code);
    expect(new Set(codes).size).toBe(codes.length);
    for (const code of codes) expect(code).toMatch(/^AR-\d{2}$/);
  });

  it("acrescenta a referência uma vez só", () => {
    const msg = withTopicRef("Olá! Gostaria de agendar uma consulta.", "/educativo/vasectomia");
    expect(msg).toBe("Olá! Gostaria de agendar uma consulta. (Ref: AR-04)");
    expect(withTopicRef(msg, "/educativo/vasectomia")).toBe(msg);
    expect(withTopicRef("Olá (Ref: Avaliação Reservada AR-02).", "/vasectomia")).toBe("Olá (Ref: Avaliação Reservada AR-02).");
  });

  it("a legenda da Bianca traz todos os códigos da tabela", () => {
    const legenda = readFileSync("brand_kit/LEGENDA-CODIGOS-WHATSAPP.md", "utf8");
    for (const t of [GENERAL_TOPIC, ...TOPIC_CODES]) expect(legenda).toContain(t.code);
    for (const code of ORIGIN_CODES) expect(legenda).toContain(`| ${code} |`);
  });
});

describe("mensagem pronta dos assuntos íntimos", () => {
  it.each(["preenchimento-peniano", "educativo-engrossamento-peniano", "engrossamento-peniano", "estetica-intima-masculina", "consulta"])(
    "em %s não diz o motivo da consulta",
    (page) => {
      const text = new URL(getWhatsAppUrl({ page })).searchParams.get("text") ?? "";
      expect(text).toContain("Dr. Felipe de Bulhões");
      expect(text).not.toMatch(/preench|engross|pên|penian|estétic|íntim/i);
    },
  );

  it("o botão flutuante das páginas educativas íntimas também é neutro", () => {
    for (const page of ["educativo-engrossamento-peniano", "educativo-disfuncao-eretil", "educativo-doenca-peyronie", "educativo-protese-peniana"]) {
      expect(isIntimateTopic(page)).toBe(true);
    }
    expect(isIntimateTopic("educativo-calculos-renais")).toBe(false);
  });

  it("a página de estética íntima começa na mensagem discreta", () => {
    const area = readFileSync("client/src/components/AreaLandingPageTemplate.tsx", "utf8");
    expect(area).toMatch(/"estetica-intima-masculina" \? "discreta" : "direta"/);
  });
});
