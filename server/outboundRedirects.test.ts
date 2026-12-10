import express from "express";
import { createServer, type Server } from "node:http";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { registerOutboundRedirects, type OutboundClickLog } from "./outboundRedirects";

describe("links curtos de saída", () => {
  let server: Server;
  let baseUrl: string;
  let logs: OutboundClickLog[];

  beforeEach(async () => {
    logs = [];
    const app = express();
    registerOutboundRedirects(app, entry => logs.push(entry));
    server = createServer(app);
    await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
    const address = server.address();
    if (!address || typeof address === "string") throw new Error("Servidor de teste sem porta");
    baseUrl = `http://127.0.0.1:${address.port}`;
  });

  afterEach(async () => {
    await new Promise<void>((resolve, reject) => server.close(error => (error ? reject(error) : resolve())));
  });

  it("redireciona /instagram ao perfil oficial sem cache e fora do índice", async () => {
    const response = await fetch(`${baseUrl}/instagram`, { redirect: "manual" });

    expect(response.status).toBe(302);
    expect(response.headers.get("location")).toBe("https://www.instagram.com/drfelipebulhoes/");
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.get("x-robots-tag")).toContain("noindex");
  });

  it("registra a origem do clique a partir dos parâmetros UTM", async () => {
    await fetch(
      `${baseUrl}/instagram?utm_source=taggo&utm_medium=cartao_digital&utm_campaign=cartao_taggo&utm_content=link_instagram`,
      { redirect: "manual" }
    );

    expect(logs).toEqual([
      {
        severity: "INFO",
        message: "outbound_redirect",
        path: "/instagram",
        destination: "https://www.instagram.com/drfelipebulhoes/",
        utm_source: "taggo",
        utm_medium: "cartao_digital",
        utm_campaign: "cartao_taggo",
        utm_content: "link_instagram",
      },
    ]);
  });

  it("descarta valores UTM fora do padrão e não registra dados do visitante", async () => {
    await fetch(`${baseUrl}/instagram?utm_source=%3Cscript%3E&utm_medium=${"a".repeat(80)}`, {
      redirect: "manual",
      headers: { "User-Agent": "teste", "X-Forwarded-For": "203.0.113.7" },
    });

    expect(logs).toHaveLength(1);
    expect(logs[0]).not.toHaveProperty("utm_source");
    expect(logs[0]).not.toHaveProperty("utm_medium");
    expect(JSON.stringify(logs[0])).not.toMatch(/203\.0\.113\.7|teste/);
  });

  it.each([
    ["/avaliar/campinas", "ChIJm5WrOkDPyJQR0-eiwlzpcoM"],
    ["/avaliar/vila-olimpia", "ChIJ-e79la5bzpQRxTxwmmf9AxQ"],
    ["/avaliar/paulista", "ChIJ-e79la5bzpQRxTxwmmf9AxQ"],
    ["/avaliar/pinheiros", "ChIJ-e79la5bzpQRxTxwmmf9AxQ"],
  ])("redireciona %s à janela de avaliação do perfil da unidade", async (path, placeId) => {
    const response = await fetch(`${baseUrl}${path}?utm_source=feegow&utm_medium=sms`, { redirect: "manual" });

    expect(response.status).toBe(302);
    expect(response.headers.get("location")).toBe(
      `https://search.google.com/local/writereview?placeid=${placeId}`
    );
    expect(response.headers.get("x-robots-tag")).toContain("noindex");
    expect(logs[0]).toMatchObject({ path, utm_source: "feegow", utm_medium: "sms" });
  });

  it.each([
    ["/agendar", "Instagram", "IG-BIO"],
    ["/yt", "YouTube", "YT"],
  ])("redireciona %s ao WhatsApp Business com a origem %s", async (path, origem, code) => {
    const response = await fetch(`${baseUrl}${path}`, { redirect: "manual" });

    expect(response.status).toBe(302);
    const location = new URL(response.headers.get("location") ?? "");
    expect(location.origin + location.pathname).toBe("https://wa.me/5511981124455");
    expect(location.searchParams.get("text")).toBe(
      `Olá! Vim pelo ${origem} e gostaria de agendar uma consulta. (Ref: ${code})`
    );
  });

  it.each([
    ["/agendar?utm_source=instagram&utm_medium=bio", "(Ref: IG-BIO)"],
    ["/agendar?utm_source=linktree&utm_medium=social", "(Ref: IG-LINK)"],
    ["/agendar?utm_source=facebook&utm_medium=paid", "(Ref: META-ANUNCIO)"],
    ["/agendar?utm_source=taggo&utm_medium=cartao_digital", "(Ref: CARTAO)"],
    ["/guia?utm_source=%3Cx%3E", "(Ref: GUIA)"],
  ])("%s gera o código %s a partir da UTM do link", async (path, ref) => {
    const response = await fetch(`${baseUrl}${path}`, { redirect: "manual" });
    const text = new URL(response.headers.get("location") ?? "").searchParams.get("text") ?? "";
    expect(text.endsWith(ref)).toBe(true);
  });

  it("redireciona /guia ao WhatsApp com a mensagem do guia", async () => {
    const response = await fetch(`${baseUrl}/guia`, { redirect: "manual" });

    expect(response.status).toBe(302);
    const location = new URL(response.headers.get("location") ?? "");
    expect(location.origin + location.pathname).toBe("https://wa.me/5511981124455");
    expect(location.searchParams.get("text")).toBe(
      'Olá! Li o guia "Antes de decidir" e gostaria de agendar uma consulta. (Ref: GUIA)'
    );
    expect(logs[0]).toMatchObject({ path: "/guia" });
  });

  it("redireciona /avaliar/doctoralia ao formulário de opinião do perfil", async () => {
    const response = await fetch(`${baseUrl}/avaliar/doctoralia?utm_source=feegow&utm_medium=sms`, {
      redirect: "manual",
    });

    expect(response.status).toBe(302);
    expect(response.headers.get("location")).toBe(
      "https://www.doctoralia.com.br/adicionar-opiniao/felipe-de-bulhoes"
    );
    expect(logs[0]).toMatchObject({ path: "/avaliar/doctoralia", utm_source: "feegow" });
  });

  it.each([
    ["/pagar/sinal", "23144129"],
    ["/pagar/teleconsulta", "23144131"],
  ])("redireciona %s ao item certo da página de pagamento", async (path, productId) => {
    const response = await fetch(`${baseUrl}${path}?utm_source=site&utm_medium=consulta`, { redirect: "manual" });

    expect(response.status).toBe(302);
    expect(response.headers.get("location")).toBe(
      `https://jim.com/a/felipe-bulhoes-1de?product=${productId}`
    );
    expect(response.headers.get("x-robots-tag")).toContain("noindex");
    expect(logs[0]).toMatchObject({ path, utm_source: "site", utm_medium: "consulta" });
  });

  it("não aceita destino informado pelo visitante", async () => {
    const response = await fetch(`${baseUrl}/instagram?next=https://exemplo.com`, { redirect: "manual" });

    expect(response.headers.get("location")).toBe("https://www.instagram.com/drfelipebulhoes/");
  });
});
