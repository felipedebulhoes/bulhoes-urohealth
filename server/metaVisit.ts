import express, { type Express, type Request, type Response } from "express";

/**
 * Visita avisada à Meta pelo servidor (API de Conversões), sem dizer a página.
 *
 * Para quê: o Pixel no navegador só roda nas páginas institucionais, porque o
 * fbevents.js manda o endereço que estiver aberto. Aqui quem monta o evento é
 * o servidor, então o que sai é sempre e só "PageView em https://felipebulhoes.com/",
 * qualquer que seja a página que a pessoa estava lendo, e mesmo que a Meta
 * mude a restrição do conjunto de dados.
 *
 * O que vai: nome do evento (PageView), hora, o domínio fixo, o IP e o
 * navegador de quem visitou (exigidos pela Meta para evento de site) e, se
 * existir, o identificador do próprio Pixel (_fbp).
 *
 * O que nunca vai nem é registrado: caminho da página, título, Referer,
 * parâmetros do link (utm, fbclid), nome, telefone, e-mail ou qualquer
 * informação de assunto. O corpo do pedido e o IP não entram no log.
 *
 * Só é chamado pelo navegador de quem aceitou os cookies de marketing
 * (client/src/components/MetaPixel.tsx). Sem a variável META_CAPI_TOKEN o
 * serviço fica desligado e responde 204 sem enviar nada.
 */
export const META_VISIT_PIXEL_ID = "1730608694762791";
export const META_VISIT_SOURCE_URL = "https://felipebulhoes.com/";
const GRAPH_VERSION = "v21.0";

const EVENT_ID = /^[A-Za-z0-9_-]{8,64}$/;
const FBP = /^fb\.\d\.\d{6,20}\.\d{1,25}$/;
const OWN_HOST = /(^|\.)(felipebulhoes\.com(\.br)?|bulhoesurohealth\.com|drfelipebulhoesurologia\.com\.br)$/;

export type MetaVisitEvent = {
  event_name: "PageView";
  event_time: number;
  event_id: string;
  action_source: "website";
  event_source_url: typeof META_VISIT_SOURCE_URL;
  user_data: { client_ip_address: string; client_user_agent: string; fbp?: string };
};

export type MetaVisitSender = (event: MetaVisitEvent) => Promise<void>;

export type MetaVisitOptions = {
  /** Token da API de Conversões. Sem ele, nada é enviado. */
  token?: string;
  /** Troca o envio real nos testes. */
  send?: MetaVisitSender;
  now?: () => number;
};

function firstForwardedIp(req: Request): string {
  const header = req.headers["x-forwarded-for"];
  const raw = (Array.isArray(header) ? header[0] : header) ?? "";
  return raw.split(",")[0]?.trim() || req.socket.remoteAddress || "";
}

function sameSite(req: Request): boolean {
  const origin = req.headers.origin;
  if (typeof origin !== "string") return false;
  try {
    return OWN_HOST.test(new URL(origin).hostname);
  } catch {
    return false;
  }
}

/** Monta o evento só com campos permitidos. Null quando o pedido não serve. */
export function buildMetaVisitEvent(req: Request, now: () => number = Date.now): MetaVisitEvent | null {
  const body = req.body && typeof req.body === "object" ? (req.body as Record<string, unknown>) : {};
  const eventId = typeof body.id === "string" && EVENT_ID.test(body.id) ? body.id : null;
  const userAgent = typeof req.headers["user-agent"] === "string" ? req.headers["user-agent"].slice(0, 512) : "";
  const ip = firstForwardedIp(req);
  if (!eventId || !userAgent || !ip) return null;

  const fbp = typeof body.fbp === "string" && FBP.test(body.fbp) ? body.fbp : undefined;
  return {
    event_name: "PageView",
    event_time: Math.floor(now() / 1000),
    event_id: eventId,
    action_source: "website",
    event_source_url: META_VISIT_SOURCE_URL,
    user_data: { client_ip_address: ip, client_user_agent: userAgent, ...(fbp ? { fbp } : {}) },
  };
}

function graphSender(token: string): MetaVisitSender {
  return async (event) => {
    const response = await fetch(`https://graph.facebook.com/${GRAPH_VERSION}/${META_VISIT_PIXEL_ID}/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ data: [event] }),
      signal: AbortSignal.timeout(3000),
    });
    // Só o código da resposta entra no log: nada do evento, do IP ou do token.
    if (!response.ok) console.warn(JSON.stringify({ severity: "WARNING", message: "meta_visit", status: response.status }));
  };
}

export function registerMetaVisit(app: Express, options: MetaVisitOptions = {}) {
  const token = options.token ?? process.env.META_CAPI_TOKEN;
  const send = options.send ?? (token ? graphSender(token) : undefined);

  app.post(
    "/registro/visita",
    express.json({ limit: "1kb", type: ["application/json", "text/plain"] }),
    async (req: Request, res: Response) => {
      res.setHeader("Cache-Control", "no-store");
      res.setHeader("X-Robots-Tag", "noindex, nofollow");

      const event = send && sameSite(req) ? buildMetaVisitEvent(req, options.now) : null;
      if (event && send) {
        try {
          await send(event);
        } catch {
          // Falha de rede com a Meta não pode atrapalhar a visita nem vazar detalhe no log.
        }
      }
      res.status(204).end();
    }
  );
}
