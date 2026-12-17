import express, { type Express, type Request, type Response } from "express";
import { intentOf, sanitizeTerms, type SearchIntent } from "../shared/searchVocabulary";
import { GENERAL_TOPIC, TOPIC_CODES } from "../shared/topicCodes";
import { clientKey, createLimitNotice, createRateLimiter, type RateLimiter } from "./rateLimit";

/**
 * Registro anônimo do uso da busca interna: uma linha no log do Cloud Run, sem
 * IP, navegador, cookie ou identificador.
 *
 * O que fica: as palavras buscadas que estão na lista fechada
 * (`shared/searchVocabulary.ts`), quantas ficaram de fora, a intenção
 * (preço, agendar, local, procedimento ou informação), o código do assunto
 * achado, o código da página onde a busca começou e o que a pessoa fez
 * (buscou, abriu uma página ou chamou no WhatsApp). Texto livre nunca é
 * registrado: o que não está na lista vira só uma contagem.
 *
 * Os dados vão no corpo do POST, e não no endereço, para não aparecerem no log
 * automático de acesso do Cloud Run (que guarda o IP).
 *
 * Nada disso vai para a Meta.
 *
 * Limite: 30 registros por minuto e 300 por hora por endereço (server/rateLimit.ts).
 * O endereço só é usado na memória para contar; não entra no registro.
 */
export const SITE_SEARCH_LIMIT = { perMinute: 30, perHour: 300, globalPerMinute: 600 } as const;
export type SiteSearchAction = "busca" | "abriu" | "whatsapp";

export type SiteSearchLog = {
  severity: "INFO";
  message: "site_search";
  acao: SiteSearchAction;
  tema: string;
  origem: string;
  resultados: "sim" | "nao";
  termos: string[];
  outros: number;
  intencao: SearchIntent;
};

const VALID_CODES = new Set([GENERAL_TOPIC, ...TOPIC_CODES].map((t) => t.code));
const ACTIONS: readonly SiteSearchAction[] = ["busca", "abriu", "whatsapp"];

function code(value: unknown): string {
  return typeof value === "string" && VALID_CODES.has(value) ? value : "AR-00";
}

export function buildSiteSearchLog(body: Record<string, unknown>): SiteSearchLog {
  const termos = sanitizeTerms(body.termos);
  const outros = Number.isInteger(body.outros) ? Math.min(Math.max(body.outros as number, 0), 20) : 0;
  return {
    severity: "INFO",
    message: "site_search",
    acao: ACTIONS.includes(body.acao as SiteSearchAction) ? (body.acao as SiteSearchAction) : "busca",
    tema: code(body.tema),
    origem: code(body.origem),
    resultados: body.resultados === "nao" ? "nao" : "sim",
    termos,
    outros,
    // Recalculada aqui a partir das palavras aceitas, sem confiar no navegador.
    intencao: intentOf(termos),
  };
}

export function registerSiteSearchLog(
  app: Express,
  log: (entry: SiteSearchLog) => void = (entry) => console.log(JSON.stringify(entry)),
  limiter: RateLimiter = createRateLimiter(SITE_SEARCH_LIMIT)
) {
  const notice = createLimitNotice("busca");
  // O formato novo e o antigo dividem a mesma contagem.
  const record = (req: Request, entry: () => SiteSearchLog) => {
    if (limiter.allow(clientKey(req))) log(entry());
    else notice();
  };

  const done = (res: Response) => {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Robots-Tag", "noindex, nofollow");
    res.status(204).end();
  };

  // Formato atual. Aceita também text/plain (sendBeacon) e descarta corpos grandes.
  app.post(
    "/registro/busca",
    express.json({ limit: "2kb", type: ["application/json", "text/plain"] }),
    (req: Request, res: Response) => {
      const body = req.body && typeof req.body === "object" ? (req.body as Record<string, unknown>) : {};
      record(req, () => buildSiteSearchLog(body));
      done(res);
    }
  );

  // Formato antigo (páginas abertas antes da atualização): só o código, nada do endereço.
  app.get("/registro/busca", (req: Request, res: Response) => {
    record(req, () => buildSiteSearchLog({ tema: req.query.tema, resultados: req.query.resultados }));
    done(res);
  });
}
