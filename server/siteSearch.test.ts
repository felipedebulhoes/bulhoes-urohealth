import express from "express";
import { createServer, type Server } from "node:http";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { getSearchIndex, searchSite } from "../shared/siteSearch";
import { hasClinicalTerm, isVocabularyWord, sanitizeTerms, searchSignal } from "../shared/searchVocabulary";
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

  it("palavras herdadas do JavaScript não quebram a busca", () => {
    for (const q of ["constructor", "toString", "__proto__", "hasOwnProperty"]) {
      expect(() => searchSite(q)).not.toThrow();
    }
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

describe("lista fechada de palavras da busca", () => {
  it("guarda só palavras da lista e conta o resto", () => {
    expect(searchSignal("João da Silva 11987654321")).toEqual({ termos: [], outros: 3, intencao: "informacao" });
    expect(searchSignal("caroço no testículo esquerdo")).toEqual({
      termos: ["caroco", "testiculo"],
      outros: 1,
      intencao: "informacao",
    });
  });

  it("nunca deixa passar e-mail, número ou nome", () => {
    const signal = searchSignal("joao.silva@gmail.com 19 99855 9890 Maria vasectomia");
    expect(signal.termos).toEqual(["vasectomia"]);
    expect(JSON.stringify(signal.termos)).not.toMatch(/joao|silva|gmail|maria|\d/);
  });

  it.each([
    ["quanto custa vasectomia", "preco"],
    ["preço do preenchimento", "preco"],
    ["agendar consulta próstata", "agendar"],
    ["onde fica em Campinas", "local"],
    ["recuperação da cirurgia de pedra", "procedimento"],
    ["o que é varicocele", "informacao"],
  ])('"%s" tem intenção %s', (query, intent) => {
    expect(searchSignal(query).intencao).toBe(intent);
  });

  it("registra assuntos que o site ainda não tem", () => {
    expect(searchSignal("hidrocele").termos).toEqual(["hidrocele"]);
    expect(searchSignal("pedras nos rins").termos).toEqual(["pedra", "rins"]);
  });

  it("só preço, agenda ou local não conta como assunto clínico", () => {
    expect(hasClinicalTerm("preço")).toBe(false);
    expect(hasClinicalTerm("agendar consulta em Campinas")).toBe(false);
    expect(hasClinicalTerm("quanto custa vasectomia")).toBe(true);
  });

  it("limita a 5 palavras", () => {
    expect(searchSignal("vasectomia prostata rim bexiga uretra penis saco").termos).toHaveLength(5);
  });

  it("palavras do site e dos sinônimos fazem parte da lista", () => {
    for (const w of ["vasectomia", "varicocele", "peyronie", "brochar", "disfuncao", "glp1"]) {
      expect(isVocabularyWord(w)).toBe(true);
    }
    for (const w of ["joao", "silva", "maria", "gmail", "constructor"]) expect(isVocabularyWord(w)).toBe(false);
  });

  it("o filtro do servidor descarta o que não está na lista", () => {
    expect(sanitizeTerms(["Vasectomia", "Fulano", 42, "x".repeat(40), "vasectomia"])).toEqual(["vasectomia"]);
    expect(sanitizeTerms("vasectomia")).toEqual([]);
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

  const post = (body: unknown, headers: Record<string, string> = {}) =>
    fetch(`${baseUrl}/registro/busca`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...headers },
      body: JSON.stringify(body),
    });

  it("guarda palavras da lista, intenção e códigos, sem IP nem navegador", async () => {
    const response = await post(
      { acao: "busca", tema: "AR-04", origem: "AR-10", resultados: "sim", termos: ["quanto", "vasectomia"], outros: 1 },
      { "X-Forwarded-For": "203.0.113.7", "User-Agent": "teste" }
    );
    expect(response.status).toBe(204);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(logs).toEqual([
      {
        severity: "INFO",
        message: "site_search",
        acao: "busca",
        tema: "AR-04",
        origem: "AR-10",
        resultados: "sim",
        termos: ["quanto", "vasectomia"],
        outros: 1,
        intencao: "preco",
      },
    ]);
    expect(JSON.stringify(logs)).not.toMatch(/203\.0\.113\.7|teste/);
  });

  it("descarta palavra fora da lista mesmo num pedido montado à mão", async () => {
    await post({ termos: ["João", "Silva", "11987654321", "hidrocele"], tema: "XX-99", acao: "apagar", outros: 999 });
    expect(logs[0]).toMatchObject({ termos: ["hidrocele"], tema: "AR-00", acao: "busca", outros: 20 });
    expect(JSON.stringify(logs)).not.toMatch(/silva|1198/i);
  });

  it("o formato antigo por endereço guarda só o código", async () => {
    await fetch(`${baseUrl}/registro/busca?tema=AR-00&resultados=nao&termo=Jo%C3%A3o%20da%20Silva`);
    expect(logs[0]).toMatchObject({ tema: "AR-00", resultados: "nao", termos: [], outros: 0 });
    expect(JSON.stringify(logs)).not.toMatch(/silva/i);
  });

  it("recusa corpo grande", async () => {
    const response = await post({ termos: ["vasectomia"], lixo: "x".repeat(5000) });
    expect(response.status).toBe(413);
    expect(logs).toEqual([]);
  });
});
