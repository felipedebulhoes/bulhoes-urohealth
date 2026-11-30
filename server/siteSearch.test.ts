import express from "express";
import { createServer, type Server } from "node:http";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { getSearchIndex, loggableSearchTerm, searchSite } from "../shared/siteSearch";
import { withTopicRef } from "../shared/topicCodes";
import { registerSiteSearchLog, type SiteSearchLog } from "./siteSearchLog";

describe("busca interna do site", () => {
  it("indexa as páginas públicas e os artigos do blog", () => {
    const paths = getSearchIndex().map((e) => e.path);
    expect(paths).toContain("/educativo/vasectomia");
    expect(paths).toContain("/consulta");
    expect(paths.some((p) => p.startsWith("/blog/"))).toBe(true);
    expect(paths.some((p) => p.startsWith("/admin"))).toBe(false);
  });

  it.each([
    ["vasectomia", "vasectomia"],
    ["pedra no rim", "calculo"],
    ["brochar", "disfuncao-eretil"],
    ["gozar rápido", "ejaculacao"],
    ["engrossar", "engrossamento"],
    ["botox", "estetica-intima"],
    ["quanto custa a consulta", "/consulta"],
    ["próstata", "prostat"],
  ])('"%s" traz no topo uma página de %s', (query, expected) => {
    const results = searchSite(query);
    expect(results.length).toBeGreaterThan(0);
    expect(results.slice(0, 3).map((r) => r.path).join(" ")).toContain(expected);
  });

  it("compara pelo começo da palavra (rim não acha primeira consulta)", () => {
    expect(searchSite("rim").map((r) => r.path)).not.toContain("/primeira-consulta");
  });

  it("busca vazia ou só com palavras comuns não traz nada", () => {
    expect(searchSite("")).toEqual([]);
    expect(searchSite("de para com")).toEqual([]);
  });

  it("só registra termo curto, sem número nem e-mail", () => {
    expect(loggableSearchTerm("Cisto no testículo")).toBe("cisto no testiculo");
    expect(loggableSearchTerm("11 98765 4321")).toBeNull();
    expect(loggableSearchTerm("joao@exemplo.com")).toBeNull();
    expect(loggableSearchTerm("tenho dor forte faz tres semanas no lado")).toBeNull();
  });
});

describe("código do WhatsApp com a página escolhida na busca", () => {
  it("usa a página aberta quando ela tem assunto", () => {
    expect(withTopicRef("Olá", "/educativo/vasectomia busca /educativo/varicocele")).toBe("Olá (Ref: AR-04)");
  });

  it("numa página geral, usa a página escolhida na busca", () => {
    expect(withTopicRef("Olá", "/consulta homepage /educativo/varicocele")).toBe("Olá (Ref: AR-10)");
  });
});

describe("registro anônimo da busca", () => {
  let server: Server;
  let baseUrl: string;
  let logs: SiteSearchLog[];

  beforeEach(async () => {
    logs = [];
    const app = express();
    registerSiteSearchLog(app, (entry) => logs.push(entry));
    server = createServer(app);
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    const address = server.address();
    if (!address || typeof address === "string") throw new Error("Servidor de teste sem porta");
    baseUrl = `http://127.0.0.1:${address.port}`;
  });

  afterEach(async () => {
    await new Promise<void>((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
  });

  it("guarda só o código quando houve resultado, mesmo que venha um termo", async () => {
    const response = await fetch(`${baseUrl}/registro/busca?tema=AR-04&resultados=sim&termo=vasectomia`, {
      headers: { "X-Forwarded-For": "203.0.113.7", "User-Agent": "teste" },
    });
    expect(response.status).toBe(204);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(logs).toEqual([{ severity: "INFO", message: "site_search", tema: "AR-04", resultados: "sim" }]);
    expect(JSON.stringify(logs)).not.toMatch(/203\.0\.113\.7|teste/);
  });

  it("guarda o termo limpo quando nada foi achado", async () => {
    await fetch(`${baseUrl}/registro/busca?tema=AR-00&resultados=nao&termo=Cisto%20no%20test%C3%ADculo`);
    expect(logs[0]).toMatchObject({ tema: "AR-00", resultados: "nao", termo: "cisto no testiculo" });
  });

  it("descarta termo com número e código inválido", async () => {
    await fetch(`${baseUrl}/registro/busca?tema=XX-99&resultados=nao&termo=11987654321`);
    expect(logs[0]).toEqual({ severity: "INFO", message: "site_search", tema: "AR-00", resultados: "nao" });
  });
});
