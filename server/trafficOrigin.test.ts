import { describe, expect, it } from "vitest";
import { withTopicRef } from "../shared/topicCodes";
import { originCode, originForPage, originFromUrl, referrerHostOf, viaText } from "../shared/trafficOrigin";

describe("origem da visita no código do WhatsApp", () => {
  it.each([
    ["?utm_source=instagram&utm_medium=bio", "", "IG-BIO"],
    ["", "https://l.instagram.com/?u=https%3A%2F%2Fwww.felipebulhoes.com%2F", "IG-BIO"],
    ["?utm_source=linktree&utm_medium=social", "", "IG-LINK"],
    ["", "https://linktr.ee/drfelipebulhoes", "IG-LINK"],
    ["?fbclid=AbC123", "", "META-ANUNCIO"],
    ["?fbclid=AbC123", "https://l.instagram.com/", "IG-BIO"],
    ["?utm_source=facebook&utm_medium=paid&fbclid=x", "", "META-ANUNCIO"],
    ["?gclid=Cj0KCQ", "", "GOOGLE-ADS"],
    ["", "https://www.google.com.br/", "GOOGLE"],
    ["?utm_source=youtube&utm_medium=video", "", "YT"],
    ["?utm_source=taggo&utm_medium=cartao_digital", "", "CARTAO"],
    ["?utm_source=guia", "", "GUIA"],
    ["", "", "SITE"],
    ["", "https://www.felipebulhoes.com/educativo/vasectomia", "SITE"],
  ])("entrada %s com referrer %s vira %s", (search, referrer, code) => {
    expect(originCode(originFromUrl(search, referrer, "www.felipebulhoes.com"))).toBe(code);
  });

  it("guarda só o domínio do referrer, nunca o endereço completo", () => {
    expect(referrerHostOf("https://www.instagram.com/p/abc/?igsh=pessoa")).toBe("instagram.com");
    const origin = originFromUrl("", "https://www.google.com/search?q=nome+da+pessoa");
    expect(JSON.stringify(origin)).not.toContain("nome");
  });

  it("marca o anúncio sem guardar o valor do identificador", () => {
    const origin = originFromUrl("?fbclid=IwAR0segredo&gclid=Cj0segredo");
    expect(origin).toEqual({ metaAd: true, googleAd: true });
    expect(viaText(origin)).toBe("anuncio-meta/anuncio-google");
  });

  it("descarta etiqueta fora do padrão", () => {
    expect(originFromUrl("?utm_source=%3Cscript%3E&utm_medium=bio")).toEqual({ medium: "bio" });
  });

  it("monta a linha via com as etiquetas completas ou só o lugar", () => {
    expect(viaText(originFromUrl("?utm_source=instagram&utm_medium=bio&utm_campaign=preenchimento&utm_content=reel-mitos")))
      .toBe("instagram/bio/preenchimento/reel-mitos");
    expect(viaText(originFromUrl("", "https://l.instagram.com/"))).toBe("instagram");
  });

  it("marca IG-GUIA só para quem veio do Instagram e está no guia do preenchimento", () => {
    expect(originForPage("IG-BIO", "/preenchimento-peniano")).toBe("IG-GUIA");
    expect(originForPage("IG-BIO", "/preenchimento-peniano/")).toBe("IG-GUIA");
    expect(originForPage("IG-BIO", "/preenchimento-peniano-sao-paulo")).toBe("IG-BIO");
    expect(originForPage("IG-BIO", "/vasectomia-sem-bisturi")).toBe("IG-BIO");
    expect(originForPage("GOOGLE", "/preenchimento-peniano")).toBe("GOOGLE");
    expect(originForPage("META-ANUNCIO", "/preenchimento-peniano")).toBe("META-ANUNCIO");
  });

  it("encaixa a origem no código do assunto", () => {
    expect(withTopicRef("Olá", "/preenchimento-peniano", "IG-BIO")).toBe("Olá (Ref: AR-01 · IG-BIO)");
    expect(withTopicRef("Olá", "/sobre", "SITE")).toBe("Olá (Ref: AR-00 · SITE)");
    expect(withTopicRef("Olá (Ref: Avaliação Reservada AR-01).", "", "GOOGLE")).toBe(
      "Olá (Ref: Avaliação Reservada AR-01 · GOOGLE)."
    );
    const once = withTopicRef("Olá", "/vasectomia", "YT");
    expect(withTopicRef(once, "/vasectomia", "SITE")).toBe(once);
  });
});
