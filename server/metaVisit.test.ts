import express from "express";
import { readFileSync } from "node:fs";
import { createServer, type Server } from "node:http";
import { resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { META_VISIT_SOURCE_URL, registerMetaVisit, type MetaVisitEvent } from "./metaVisit";

const projectRoot = resolve(import.meta.dirname, "..");

describe("visita avisada à Meta pelo servidor, sem a página", () => {
  let server: Server;
  let baseUrl: string;
  let sent: MetaVisitEvent[];

  async function start(options: Parameters<typeof registerMetaVisit>[1]) {
    const app = express();
    registerMetaVisit(app, options);
    server = createServer(app);
    await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
    const address = server.address();
    if (!address || typeof address === "string") throw new Error("Servidor de teste sem porta");
    baseUrl = `http://127.0.0.1:${address.port}`;
  }

  beforeEach(() => {
    sent = [];
  });

  afterEach(async () => {
    // O último teste só lê arquivos e não sobe servidor.
    if (server?.listening) await new Promise<void>((done) => server.close(() => done()));
  });

  const post = (body: unknown, headers: Record<string, string> = {}) =>
    fetch(`${baseUrl}/registro/visita`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Origin: "https://felipebulhoes.com",
        "User-Agent": "NavegadorDeTeste/1.0",
        "X-Forwarded-For": "203.0.113.7, 10.0.0.1",
        ...headers,
      },
      body: JSON.stringify(body),
    });

  it("manda só PageView no domínio, com IP, navegador e o identificador do Pixel", async () => {
    await start({ send: async (event) => void sent.push(event), now: () => 1_796_000_000_000 });
    const response = await post(
      { id: "abc12345-evento", fbp: "fb.1.1784482207406.887478113480174197" },
      { Referer: "https://felipebulhoes.com/preenchimento-peniano?utm_campaign=x&fbclid=segredo" }
    );
    expect(response.status).toBe(204);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(sent).toEqual([
      {
        event_name: "PageView",
        event_time: 1_796_000_000,
        event_id: "abc12345-evento",
        action_source: "website",
        event_source_url: "https://felipebulhoes.com/",
        user_data: {
          client_ip_address: "203.0.113.7",
          client_user_agent: "NavegadorDeTeste/1.0",
          fbp: "fb.1.1784482207406.887478113480174197",
        },
      },
    ]);
  });

  it("nunca repassa página, título, assunto ou parâmetros, mesmo que o navegador mande", async () => {
    await start({ send: async (event) => void sent.push(event) });
    await post(
      {
        id: "abc12345-evento",
        path: "/disfuncao-eretil",
        url: "https://felipebulhoes.com/vasectomia-sem-bisturi",
        title: "Preenchimento peniano",
        tema: "AR-01",
        fbc: "fb.1.123.IwAR0segredo",
        nome: "Fulano",
        telefone: "11999999999",
      },
      { Referer: "https://felipebulhoes.com/disfuncao-eretil?fbclid=IwAR0segredo" }
    );
    expect(sent).toHaveLength(1);
    const texto = JSON.stringify(sent[0]);
    for (const proibido of ["disfuncao", "vasectomia", "Preenchimento", "AR-01", "segredo", "Fulano", "11999999999", "fbc"]) {
      expect(texto).not.toContain(proibido);
    }
    expect(sent[0].event_source_url).toBe(META_VISIT_SOURCE_URL);
    expect(Object.keys(sent[0].user_data).sort()).toEqual(["client_ip_address", "client_user_agent"]);
  });

  it("clique de WhatsApp vira o evento de nome neutro, no mesmo domínio fixo e sem a página", async () => {
    await start({ send: async (event) => void sent.push(event) });
    await post(
      { id: "abc12345-clique", tipo: "whatsapp", mensagem: "Olá (Ref: AR-01 · IG-BIO)", path: "/preenchimento-peniano" },
      { Referer: "https://felipebulhoes.com/preenchimento-peniano" }
    );
    await post({ id: "abc12345-outro", tipo: "Vasectomia" });
    expect(sent.map((event) => event.event_name)).toEqual(["Contato Via Whatsapp", "PageView"]);
    expect(sent[0].event_source_url).toBe(META_VISIT_SOURCE_URL);
    const texto = JSON.stringify(sent);
    for (const proibido of ["preenchimento", "AR-01", "IG-BIO", "Vasectomia", "Olá"]) expect(texto).not.toContain(proibido);
  });

  it("ignora pedido de outro site, sem identificador válido ou com _fbp fora do padrão", async () => {
    await start({ send: async (event) => void sent.push(event) });
    expect((await post({ id: "abc12345-evento" }, { Origin: "https://outro-site.com" })).status).toBe(204);
    expect((await post({ id: "<script>" })).status).toBe(204);
    expect((await post({})).status).toBe(204);
    expect(sent).toHaveLength(0);

    await post({ id: "abc12345-evento", fbp: "fb.1.abc.<x>" });
    expect(sent).toHaveLength(1);
    expect(sent[0].user_data.fbp).toBeUndefined();
  });

  it("fica desligado sem o token e não quebra quando a Meta falha", async () => {
    await start({ token: "" });
    expect((await post({ id: "abc12345-evento" })).status).toBe(204);
    await new Promise<void>((done) => server.close(() => done()));

    await start({
      send: async () => {
        throw new Error("rede");
      },
    });
    expect((await post({ id: "abc12345-evento" })).status).toBe(204);
  });

  it("o site só chama o servidor com consentimento, fora das páginas institucionais e sem mandar o endereço", () => {
    const pixel = readFileSync(resolve(projectRoot, "client/src/components/MetaPixel.tsx"), "utf8");
    const notify = pixel.slice(pixel.indexOf("function notifyServerVisit"), pixel.indexOf("export default function MetaPixel"));
    expect(notify).toContain("institutionalPaths[path]) return");
    expect(notify).toContain("isIndexableSitePath(path)");
    expect(notify).toContain('referrerPolicy: "origin"');
    expect(notify).toContain("JSON.stringify({ id, tipo, ...(fbp ? { fbp } : {}) })");
    expect(notify).not.toContain("location.href");
    expect(notify).not.toContain("document.title");
    expect(pixel).toMatch(/if \(hasMarketingConsent\(\)\) \{\s*loadPixel\(\);\s*notifyServerVisit\(\);/);

    const server = readFileSync(resolve(projectRoot, "server/metaVisit.ts"), "utf8");
    expect(server).not.toContain("req.headers.referer");
    expect(server).not.toContain("console.log");
  });
});
