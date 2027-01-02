/**
 * Origem da visita para o código "(Ref: AR-xx · ORIGEM)" da mensagem do WhatsApp.
 *
 * Fonte do formato: 07_Conteudo-e-Marketing/7_FERRAMENTAS/PLANO-ATRIBUICAO-EXECUCAO.md,
 * seção 2. Os mesmos códigos estão na legenda da Bianca e nas regras do Gabriel.
 *
 * O que entra: só as etiquetas que nós mesmos colocamos nos links (utm_*), o
 * domínio de onde a pessoa veio (nunca o endereço completo) e se o link trazia
 * marca de anúncio (fbclid, gclid, gbraid, wbraid). O valor desses
 * identificadores nunca é guardado nem enviado.
 */
export const ORIGIN_CODES = [
  "IG-BIO",
  "IG-LINK",
  "IG-GUIA",
  "META-ANUNCIO",
  "GOOGLE",
  "GOOGLE-ADS",
  "SITE",
  "YT",
  "GUIA",
  "CARTAO",
] as const;

export type OriginCode = (typeof ORIGIN_CODES)[number];

export interface TrafficOrigin {
  source?: string;
  medium?: string;
  campaign?: string;
  content?: string;
  /** Só o domínio, sem "www.". */
  referrerHost?: string;
  /** O link trazia fbclid. */
  metaAd?: boolean;
  /** O link trazia gclid, gbraid ou wbraid. */
  googleAd?: boolean;
}

const SAFE_TAG = /^[a-z0-9_.-]{1,64}$/;
const PAID_MEDIUM = /^(paid|cpc|ppc|ads?|anuncio|paid[_-]?social|social[_-]?paid|cpm)$/;
const OWN_HOST = /(^|\.)felipebulhoes\.com$|^localhost$|^127\.0\.0\.1$/;

/** Etiqueta limpa (minúscula, até 64 caracteres seguros) ou undefined. */
export function cleanTag(value: string | null | undefined): string | undefined {
  if (typeof value !== "string") return undefined;
  const v = value.trim().toLowerCase();
  return SAFE_TAG.test(v) ? v : undefined;
}

/** Domínio de quem mandou a visita, sem "www." e sem o próprio site. */
export function referrerHostOf(referrer: string | null | undefined, ownHost = ""): string | undefined {
  if (!referrer) return undefined;
  try {
    const host = new URL(referrer).hostname.toLowerCase().replace(/^www\./, "");
    if (!host || OWN_HOST.test(host) || host === ownHost.toLowerCase().replace(/^www\./, "")) return undefined;
    return host;
  } catch {
    return undefined;
  }
}

/** Lê a origem do endereço de entrada e do referrer. Null quando não há nada. */
export function originFromUrl(search: string, referrer = "", ownHost = ""): TrafficOrigin | null {
  const params = new URLSearchParams(search);
  const origin: TrafficOrigin = {
    source: cleanTag(params.get("utm_source")),
    medium: cleanTag(params.get("utm_medium")),
    campaign: cleanTag(params.get("utm_campaign")),
    content: cleanTag(params.get("utm_content")),
    referrerHost: referrerHostOf(referrer, ownHost),
    metaAd: params.has("fbclid") || undefined,
    googleAd: params.has("gclid") || params.has("gbraid") || params.has("wbraid") || undefined,
  };
  for (const key of Object.keys(origin) as (keyof TrafficOrigin)[]) {
    if (origin[key] === undefined) delete origin[key];
  }
  return Object.keys(origin).length ? origin : null;
}

const isHost = (host: string, pattern: RegExp) => pattern.test(host);

/** Nome genérico do lugar de onde a pessoa veio, para a linha "[via: …]". */
export function referrerName(host: string | undefined): string | undefined {
  if (!host) return undefined;
  if (isHost(host, /(^|\.)instagram\.com$/)) return "instagram";
  if (isHost(host, /(^|\.)linktr\.ee$/)) return "linktree";
  if (isHost(host, /(^|\.)(facebook\.com|fb\.com|fb\.me)$/)) return "facebook";
  if (isHost(host, /(^|\.)(youtube\.com|youtu\.be)$/)) return "youtube";
  if (isHost(host, /(^|\.)google\.[a-z.]+$/)) return "google";
  return cleanTag(host);
}

/** Código de origem da seção 2 do plano. Sem origem: SITE. */
export function originCode(origin: TrafficOrigin | null | undefined): OriginCode {
  if (!origin) return "SITE";
  const s = origin.source ?? "";
  const m = origin.medium ?? "";
  const r = referrerName(origin.referrerHost) ?? "";

  if (origin.googleAd || (s === "google" && PAID_MEDIUM.test(m))) return "GOOGLE-ADS";
  if (["facebook", "fb", "meta", "instagram", "ig"].includes(s) && PAID_MEDIUM.test(m)) return "META-ANUNCIO";
  if (s === "taggo" || m.includes("cartao")) return "CARTAO";
  if (s === "guia" || m === "guia") return "GUIA";
  if (s === "youtube" || s === "yt" || (!s && r === "youtube")) return "YT";
  if (s === "linktree" || (!s && r === "linktree")) return "IG-LINK";
  if (s === "instagram" || s === "ig" || (!s && r === "instagram")) return "IG-BIO";
  // fbclid sem etiqueta e sem ter vindo do Instagram ou do Linktree: link de anúncio da Meta.
  if (origin.metaAd && !s) return "META-ANUNCIO";
  if (s === "google" || (!s && r === "google")) return "GOOGLE";
  return "SITE";
}

/** Página do guia do preenchimento, primeiro link da bio do Instagram desde 01/01/2027. */
const GUIDE_PATH = "/preenchimento-peniano";

/**
 * Quem veio da bio do Instagram e chama a partir do guia recebe IG-GUIA no lugar de IG-BIO.
 * As outras origens (Google, anúncio, etc.) não mudam, para não perder de onde a pessoa veio.
 */
export function originForPage(code: OriginCode, pathname: string): OriginCode {
  return code === "IG-BIO" && pathname.replace(/\/+$/, "") === GUIDE_PATH ? "IG-GUIA" : code;
}

/** Texto da linha "[via: …]": etiquetas do link, ou só o nome do lugar de origem. */
export function viaText(origin: TrafficOrigin | null | undefined): string {
  if (!origin) return "";
  const parts = [origin.source, origin.medium, origin.campaign, origin.content].filter(Boolean) as string[];
  if (!parts.length) {
    const name = referrerName(origin.referrerHost);
    if (name) parts.push(name);
  }
  if (origin.metaAd) parts.push("anuncio-meta");
  if (origin.googleAd) parts.push("anuncio-google");
  return parts.join("/");
}

export function sameOrigin(a: TrafficOrigin | null | undefined, b: TrafficOrigin | null | undefined): boolean {
  return viaText(a) === viaText(b);
}
