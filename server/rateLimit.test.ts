import express from "express";
import { createServer, type Server } from "node:http";
import { afterEach, describe, expect, it } from "vitest";
import { registerMetaVisit, type MetaVisitEvent } from "./metaVisit";
import { createRateLimiter } from "./rateLimit";
import { registerSiteSearchLog, type SiteSearchLog } from "./siteSearchLog";

describe("limite de registros por visitante", () => {
  it("deixa passar 60 por minuto e barra o 61º", () => {
    let t = 1_000_000;
    const limiter = createRateLimiter({ perMinute: 60, perHour: 600, globalPerMinute: 10_000, now: () => t });
    const results = Array.from({ length: 61 }, () => limiter.allow("203.0.113.7"));
    expect(results.filter(Boolean)).toHaveLength(60);
    expect(results[60]).toBe(false);
    t += 60_000;
    expect(limiter.allow("203.0.113.7")).toBe(true);
  });

  it("conta cada endereço separado", () => {
    const limiter = createRateLimiter({ perMinute: 1, perHour: 10, globalPerMinute: 100, now: () => 0 });
    expect(limiter.allow("a")).toBe(true);
    expect(limiter.allow("a")).toBe(false);
    expect(limiter.allow("b")).toBe(true);
  });

  it("segura o total da hora mesmo espalhado em vários minutos", () => {
    let t = 0;
    const limiter = createRateLimiter({ perMinute: 60, perHour: 600, globalPerMinute: 10_000, now: () => t });
    let passed = 0;
    for (let minute = 0; minute < 11; minute++) {
      for (let i = 0; i < 60; i++) if (limiter.allow("x")) passed++;
      t += 60_000;
    }
    expect(passed).toBe(600);
    t = 3_600_000;
    expect(limiter.allow("x")).toBe(true);
  });

  it("tem teto geral para quem troca o endereço a cada pedido", () => {
    const limiter = createRateLimiter({ perMinute: 60, perHour: 600, globalPerMinute: 5, now: () => 0 });
    const results = Array.from({ length: 8 }, (_, i) => limiter.allow(`198.51.100.${i}`));
    expect(results.filter(Boolean)).toHaveLength(5);
  });

  it("não guarda mais endereços que o máximo", () => {
    let t = 0;
    const limiter = createRateLimiter({ perMinute: 60, perHour: 600, globalPerMinute: 10_000, maxKeys: 3, now: () => t });
    ["a", "b", "c", "d"].forEach((k) => limiter.allow(k));
    expect(limiter.size()).toBe(3);
    t = 3_600_000;
    expect(limiter.allow("e")).toBe(true);
    expect(limiter.size()).toBe(1);
  });
});

describe("as rotas respondem 204 igual quando passam do limite", () => {
  let server: Server;
  let baseUrl: string;

  async function listen(app: express.Express) {
    server = createServer(app);
    await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
    const address = server.address();
    if (!address || typeof address === "string") throw new Error("sem porta");
    baseUrl = `http://127.0.0.1:${address.port}`;
  }

  afterEach(async () => {
    if (server?.listening) await new Promise<void>((done) => server.close(() => done()));
  });

  it("visita: o 61º do mesmo endereço não vai à Meta", async () => {
    const sent: MetaVisitEvent[] = [];
    const app = express();
    registerMetaVisit(app, { send: async (e) => void sent.push(e), now: () => 1_796_000_000_000 });
    await listen(app);
    const statuses: number[] = [];
    for (let i = 0; i < 61; i++) {
      const r = await fetch(`${baseUrl}/registro/visita`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Origin: "https://felipebulhoes.com",
          "User-Agent": "NavegadorDeTeste/1.0",
          "X-Forwarded-For": "203.0.113.7",
        },
        body: JSON.stringify({ id: `evento-${String(i).padStart(4, "0")}` }),
      });
      statuses.push(r.status);
    }
    expect(new Set(statuses)).toEqual(new Set([204]));
    expect(sent).toHaveLength(60);
  });

  it("busca: o formato novo e o antigo dividem os 30 por minuto", async () => {
    const logs: SiteSearchLog[] = [];
    const app = express();
    registerSiteSearchLog(app, (e) => void logs.push(e));
    await listen(app);
    const headers = { "X-Forwarded-For": "203.0.113.9", "Content-Type": "application/json" };
    for (let i = 0; i < 20; i++) {
      const r = await fetch(`${baseUrl}/registro/busca`, { method: "POST", headers, body: JSON.stringify({ acao: "busca" }) });
      expect(r.status).toBe(204);
    }
    for (let i = 0; i < 15; i++) {
      const r = await fetch(`${baseUrl}/registro/busca?tema=AR-00`, { headers });
      expect(r.status).toBe(204);
      expect(r.headers.get("cache-control")).toBe("no-store");
    }
    expect(logs).toHaveLength(30);
  });
});
