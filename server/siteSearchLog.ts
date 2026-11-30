import type { Express, Request, Response } from "express";
import { GENERAL_TOPIC, TOPIC_CODES } from "../shared/topicCodes";

/**
 * Registro anônimo do uso da busca interna, no mesmo formato dos links curtos
 * (`outboundRedirects.ts`): uma linha no log do Cloud Run, sem IP, navegador,
 * cookie ou identificador. Guarda só o código do assunto do primeiro
 * resultado e se a busca achou alguma página. O texto digitado nunca é
 * registrado: até um termo curto pode ser um nome ou um dado de saúde.
 *
 * Nada disso vai para a Meta ou para o Google.
 */
export type SiteSearchLog = {
  severity: "INFO";
  message: "site_search";
  tema: string;
  resultados: "sim" | "nao";
};

const VALID_CODES = new Set([GENERAL_TOPIC, ...TOPIC_CODES].map((t) => t.code));

export function registerSiteSearchLog(
  app: Express,
  log: (entry: SiteSearchLog) => void = (entry) => console.log(JSON.stringify(entry))
) {
  app.get("/registro/busca", (req: Request, res: Response) => {
    const tema = typeof req.query.tema === "string" && VALID_CODES.has(req.query.tema) ? req.query.tema : "AR-00";
    const resultados = req.query.resultados === "nao" ? "nao" : "sim";
    const entry: SiteSearchLog = { severity: "INFO", message: "site_search", tema, resultados };
    log(entry);
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Robots-Tag", "noindex, nofollow");
    res.status(204).end();
  });
}
