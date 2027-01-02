/**
 * Advanced Tracking Module — Google Ads Attribution & UTM Persistence
 * 
 * Funcionalidades:
 * 1. Captura e persiste gclid, gbraid, wbraid e UTMs por 90 dias (localStorage + cookies first-party)
 * 2. Eventos GA4 específicos por tipo de clique (lead_whatsapp, lead_doctoralia, lead_phone, lead_maps)
 * 3. Placeholders para labels de conversão Google Ads por tipo de evento
 * 4. WhatsApp parametrizado com mensagens diferentes por página/campanha
 * 5. Listener global de cliques para captura automática de eventos de contato
 * 
 * Google Ads ID: AW-18050357375
 * GA4 ID: G-PJHFGVQPS6
 */
import { withTopicRef } from "@shared/topicCodes";
import {
  cleanTag,
  originCode,
  originForPage,
  originFromUrl,
  referrerName,
  sameOrigin,
  viaText,
  type OriginCode,
  type TrafficOrigin,
} from "@shared/trafficOrigin";


import { hasAnalyticsConsent, hasMarketingConsent } from "./consent";
import { shouldSendAdsConversion, shouldSendGa4Event } from "./analytics";

// ===== CONFIGURAÇÃO =====
const GOOGLE_ADS_ID = "AW-18050357375";
const STORAGE_KEY = "fb_ads_attribution";
const COOKIE_PREFIX = "ads_";
const EXPIRY_DAYS = 90;

// Rótulos de conversão do Google Ads. Desde 12/12/2026 a conta tem uma conversão
// só, "Clique no WhatsApp". Rótulo vazio = nada vai ao Google Ads.
const GOOGLE_ADS_LABELS: Record<string, string> = {
  lead_whatsapp: "uoGoCJq7iMsdEP-wip9D",
  lead_doctoralia: "",
  lead_phone: "",
  lead_maps: "",
  lead_chat: "",
};

// ===== TIPOS =====
interface AttributionData {
  gclid?: string;
  gbraid?: string;
  wbraid?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;
  landing_page?: string;
  timestamp: number;
  expiry: number;
}

// ===== COOKIES FIRST-PARTY =====

/**
 * Define um cookie first-party com expiração configurável
 */
function setCookie(name: string, value: string, days: number = EXPIRY_DAYS): void {
  const date = new Date();
  date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
  const expires = `expires=${date.toUTCString()}`;
  document.cookie = `${name}=${encodeURIComponent(value)}; ${expires}; path=/; SameSite=Lax`;
}

/**
 * Obtém um cookie pelo nome
 */
function getCookie(name: string): string | null {
  const nameEQ = `${name}=`;
  const cookies = document.cookie.split(";");
  for (let cookie of cookies) {
    cookie = cookie.trim();
    if (cookie.startsWith(nameEQ)) {
      return decodeURIComponent(cookie.substring(nameEQ.length));
    }
  }
  return null;
}

/**
 * Persiste parâmetros individuais em cookies first-party como backup
 */
function persistToCookies(data: AttributionData): void {
  const params = ["gclid", "gbraid", "wbraid", "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"] as const;
  params.forEach((param) => {
    const value = data[param];
    if (value) {
      try {
        setCookie(`${COOKIE_PREFIX}${param}`, value);
      } catch {
        // Cookie indisponível
      }
    }
  });
}

/**
 * Recupera parâmetros de cookies first-party (fallback quando localStorage falha)
 */
function getFromCookies(): Partial<AttributionData> | null {
  const params = ["gclid", "gbraid", "wbraid", "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"] as const;
  const result: Partial<AttributionData> = {};
  let hasAny = false;

  params.forEach((param) => {
    const value = getCookie(`${COOKIE_PREFIX}${param}`);
    if (value) {
      (result as any)[param] = value;
      hasAny = true;
    }
  });

  return hasAny ? result : null;
}

// ===== GCLID / UTM PERSISTENCE =====

/**
 * Captura gclid, gbraid, wbraid e UTMs da URL e persiste em localStorage + cookies por 90 dias.
 * Deve ser chamado uma vez no carregamento da página (App.tsx ou main.tsx).
 */
export function captureAttribution(): void {
  if (typeof window === "undefined" || !hasMarketingConsent()) return;

  rememberFirstOrigin();
  const params = new URLSearchParams(window.location.search);
  // Aceite dado depois de navegar: as etiquetas já saíram do endereço, mas
  // continuam na memória da visita.
  if (!params.has("utm_source") && visitOrigin) {
    if (visitOrigin.source) params.set("utm_source", visitOrigin.source);
    if (visitOrigin.medium) params.set("utm_medium", visitOrigin.medium);
    if (visitOrigin.campaign) params.set("utm_campaign", visitOrigin.campaign);
    if (visitOrigin.content) params.set("utm_content", visitOrigin.content);
  }
  const gclid = params.get("gclid");
  const gbraid = params.get("gbraid");
  const wbraid = params.get("wbraid");
  const utm_source = params.get("utm_source");
  const utm_medium = params.get("utm_medium");
  const utm_campaign = params.get("utm_campaign");
  const utm_term = params.get("utm_term");
  const utm_content = params.get("utm_content");

  // Só persiste se houver algum parâmetro de atribuição
  const hasAttribution = gclid || gbraid || wbraid || utm_source || utm_medium || utm_campaign;
  if (!hasAttribution) return;

  const now = Date.now();
  const expiry = now + EXPIRY_DAYS * 24 * 60 * 60 * 1000;

  const data: AttributionData = {
    ...(gclid && { gclid }),
    ...(gbraid && { gbraid }),
    ...(wbraid && { wbraid }),
    ...(utm_source && { utm_source }),
    ...(utm_medium && { utm_medium }),
    ...(utm_campaign && { utm_campaign }),
    ...(utm_term && { utm_term }),
    ...(utm_content && { utm_content }),
    landing_page: window.location.pathname,
    timestamp: now,
    expiry,
  };

  // Persistir em localStorage
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // localStorage indisponível (modo privado em alguns browsers)
  }

  // Persistir em cookies first-party (backup)
  persistToCookies(data);
}

/**
 * Recupera dados de atribuição persistidos.
 * Tenta localStorage primeiro, depois cookies como fallback.
 * Retorna null se expirado ou inexistente.
 */
export function getAttribution(): AttributionData | null {
  if (typeof window === "undefined") return null;

  // Tentar localStorage primeiro
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const data: AttributionData = JSON.parse(raw);
      if (Date.now() > data.expiry) {
        localStorage.removeItem(STORAGE_KEY);
      } else {
        return data;
      }
    }
  } catch {
    // localStorage indisponível
  }

  // Fallback: tentar cookies
  const cookieData = getFromCookies();
  if (cookieData) {
    return {
      ...cookieData,
      timestamp: Date.now(),
      expiry: Date.now() + EXPIRY_DAYS * 24 * 60 * 60 * 1000,
    } as AttributionData;
  }

  return null;
}

// ===== ORIGEM DA VISITA (código "(Ref: AR-xx · ORIGEM)") =====
//
// Sem aceite de cookies: a origem fica só na memória da página aberta (variável
// deste módulo). Não grava cookie nem nada no navegador e some ao fechar a aba.
// Com aceite de marketing: guarda também a primeira origem por 90 dias, além da
// última, que já fica em fb_ads_attribution.

const FIRST_ORIGIN_KEY = "fb_first_origin";
let visitOrigin: TrafficOrigin | null = null;
let visitOriginRead = false;

/** Lê a origem do endereço de entrada. Chamar uma vez, antes da primeira navegação. */
export function captureVisitOrigin(): void {
  if (typeof window === "undefined" || visitOriginRead) return;
  visitOriginRead = true;
  visitOrigin = originFromUrl(window.location.search, document.referrer, window.location.hostname);
  rememberFirstOrigin();
}

/** Com aceite de marketing, guarda a primeira origem conhecida (uma vez, 90 dias). */
export function rememberFirstOrigin(): void {
  if (typeof window === "undefined" || !hasMarketingConsent()) return;
  const current = currentOrigin();
  if (!current) return;
  try {
    const raw = localStorage.getItem(FIRST_ORIGIN_KEY);
    if (raw && Date.now() < (JSON.parse(raw) as { expiry: number }).expiry) return;
    localStorage.setItem(
      FIRST_ORIGIN_KEY,
      JSON.stringify({ origin: current, expiry: Date.now() + EXPIRY_DAYS * 24 * 60 * 60 * 1000 })
    );
  } catch {
    // armazenamento indisponível
  }
}

function storedFirstOrigin(): TrafficOrigin | null {
  if (typeof window === "undefined" || !hasMarketingConsent()) return null;
  try {
    const raw = localStorage.getItem(FIRST_ORIGIN_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as { origin: TrafficOrigin; expiry: number };
    return Date.now() < data.expiry ? data.origin : null;
  } catch {
    return null;
  }
}

/** Origem desta visita; sem ela, a última guardada com aceite de cookies. */
export function currentOrigin(): TrafficOrigin | null {
  if (!visitOriginRead) captureVisitOrigin();
  if (visitOrigin) return visitOrigin;
  if (!hasMarketingConsent()) return null;
  const a = getAttribution();
  if (!a) return null;
  const stored: TrafficOrigin = {
    ...(a.utm_source && { source: cleanTag(a.utm_source) }),
    ...(a.utm_medium && { medium: cleanTag(a.utm_medium) }),
    ...(a.utm_campaign && { campaign: cleanTag(a.utm_campaign) }),
    ...(a.utm_content && { content: cleanTag(a.utm_content) }),
    ...((a.gclid || a.gbraid || a.wbraid) && { googleAd: true }),
  };
  return Object.values(stored).some(Boolean) ? stored : null;
}

/** Código de origem para o "(Ref: AR-xx · ORIGEM)". */
export function currentOriginCode(): OriginCode {
  return originCode(currentOrigin());
}

/** withTopicRef com a origem da visita. */
export function withOriginRef(message: string, paths: string): string {
  const pathname = typeof window === "undefined" ? "" : window.location.pathname;
  return withTopicRef(message, paths, originForPage(currentOriginCode(), pathname));
}

/** Linha "\n[via: …]" com as etiquetas da origem e, se houver, a primeira origem anterior. */
export function originViaLine(): string {
  const current = currentOrigin();
  const first = storedFirstOrigin();
  let text = viaText(current);
  if (first && current && !sameOrigin(first, current)) text += ` · antes: ${viaText(first)}`;
  else if (first && !current) text = viaText(first);
  return text ? `\n[via: ${text}]` : "";
}

/**
 * Links da Doctoralia: troca o utm_source=site pela origem de entrada, quando há.
 * O lugar do botão no site vai para utm_content. Outros links ficam como estão.
 */
export function doctoraliaHrefWithOrigin(href: string, origin: TrafficOrigin | null = currentOrigin()): string {
  if (!origin || !/doctoralia\.com\.br/.test(href)) return href;
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return href;
  }
  if (url.searchParams.get("utm_source") !== "site") return href;
  const source = origin.source ?? referrerName(origin.referrerHost) ?? (origin.metaAd ? "meta" : undefined) ?? (origin.googleAd ? "google" : undefined);
  if (!source) return href;
  const placement = [url.searchParams.get("utm_medium"), url.searchParams.get("utm_campaign")].filter(Boolean).join("-");
  const medium = origin.medium ?? (origin.metaAd || origin.googleAd ? "paid" : "referral");
  url.searchParams.set("utm_source", source);
  url.searchParams.set("utm_medium", medium);
  if (origin.campaign) url.searchParams.set("utm_campaign", origin.campaign);
  else url.searchParams.delete("utm_campaign");
  url.searchParams.set("utm_content", cleanTag(`site-${placement}`.slice(0, 64)) ?? "site");
  return url.toString();
}

/** Reescreve o link da Doctoralia na hora do clique (vale sem aceite de cookies). */
export function initDoctoraliaOriginLinks(): void {
  if (typeof window === "undefined") return;
  const rewrite = (e: Event) => {
    const link = (e.target as HTMLElement | null)?.closest?.("a") as HTMLAnchorElement | null;
    if (!link?.href || !link.href.includes("doctoralia.com.br")) return;
    const next = doctoraliaHrefWithOrigin(link.href);
    if (next !== link.href) link.href = next;
  };
  document.addEventListener("pointerdown", rewrite, true);
  document.addEventListener("click", rewrite, true);
  document.addEventListener("auxclick", rewrite, true);
}

// ===== ENGAGEMENT METRICS =====

/**
 * Rastreia tempo na página, interações (cliques, scrolls) e profundidade de scroll.
 * Métricas são anexadas automaticamente a cada evento de conversão.
 */
const engagement = {
  pageLoadTime: Date.now(),
  clicks: 0,
  scrolls: 0,
  maxScrollDepth: 0,
  initialized: false,
};

/**
 * Inicializa rastreamento de engajamento na página.
 * Deve ser chamado uma vez no carregamento.
 */
export function initEngagementTracking(): void {
  if (typeof window === "undefined" || engagement.initialized) return;
  engagement.initialized = true;
  engagement.pageLoadTime = Date.now();
  engagement.clicks = 0;
  engagement.scrolls = 0;
  engagement.maxScrollDepth = 0;

  // Contar cliques
  document.addEventListener("click", () => {
    engagement.clicks++;
  }, { passive: true });

  // Contar scrolls e profundidade máxima
  let scrollTimeout: ReturnType<typeof setTimeout> | null = null;
  window.addEventListener("scroll", () => {
    if (!scrollTimeout) {
      engagement.scrolls++;
    }
    // Debounce scroll count (1 scroll = 1 gesto contínuo)
    if (scrollTimeout) clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(() => { scrollTimeout = null; }, 150);

    // Calcular profundidade de scroll
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (docHeight > 0) {
      const depth = Math.round((scrollTop / docHeight) * 100);
      if (depth > engagement.maxScrollDepth) {
        engagement.maxScrollDepth = depth;
      }
    }
  }, { passive: true });

  // Reset ao navegar (SPA)
  const originalPushState = history.pushState;
  history.pushState = function (...args) {
    engagement.pageLoadTime = Date.now();
    engagement.clicks = 0;
    engagement.scrolls = 0;
    engagement.maxScrollDepth = 0;
    return originalPushState.apply(this, args);
  };
}

/**
 * Retorna métricas de engajamento atuais
 */
function getEngagementMetrics() {
  return {
    time_on_page_seconds: Math.round((Date.now() - engagement.pageLoadTime) / 1000),
    interactions_clicks: engagement.clicks,
    interactions_scrolls: engagement.scrolls,
    max_scroll_depth_percent: engagement.maxScrollDepth,
  };
}

// ===== EVENTOS GA4 ESPECÍFICOS =====

declare global {
  interface Window {
    gtag: (...args: any[]) => void;
    dataLayer: any[];
    fbq?: (...args: any[]) => void;
  }
}

function fireGA4Event(eventName: string, params: Record<string, string | number | boolean | undefined>) {
  if (typeof window === "undefined" || !window.gtag || !hasAnalyticsConsent()) return;
  // O mesmo clique também passa pelo onClick do botão: cada evento vai uma vez só.
  if (!shouldSendGa4Event(eventName)) return;

  // Anexar dados de atribuição e métricas de engajamento ao evento
  const attribution = getAttribution();
  const engagementData = getEngagementMetrics();
  const enrichedParams: Record<string, string | number | boolean | undefined> = {
    ...params,
    page_path: window.location.pathname,
    service_context: getServiceContext(),
    // Métricas de engajamento
    time_on_page_seconds: engagementData.time_on_page_seconds,
    interactions_clicks: engagementData.interactions_clicks,
    interactions_scrolls: engagementData.interactions_scrolls,
    max_scroll_depth_percent: engagementData.max_scroll_depth_percent,
    // Atribuição
    ...(attribution?.gclid && { gclid: attribution.gclid }),
    ...(attribution?.gbraid && { gbraid: attribution.gbraid }),
    ...(attribution?.wbraid && { wbraid: attribution.wbraid }),
    ...(attribution?.utm_source && { utm_source: attribution.utm_source }),
    ...(attribution?.utm_medium && { utm_medium: attribution.utm_medium }),
    ...(attribution?.utm_campaign && { utm_campaign: attribution.utm_campaign }),
    ...(attribution?.utm_term && { utm_term: attribution.utm_term }),
    ...(attribution?.utm_content && { utm_content: attribution.utm_content }),
  };

  window.gtag("event", eventName, enrichedParams);
}

function fireGoogleAdsConversion(eventType: string, value: number) {
  if (typeof window === "undefined" || !window.gtag || !hasMarketingConsent()) return;

  const label = GOOGLE_ADS_LABELS[eventType];
  if (!label) return;
  // Não disparar se label for placeholder
  if (label.includes("AQUI")) return;
  const sendTo = `${GOOGLE_ADS_ID}/${label}`;
  // O mesmo clique também passa pelo onClick do botão: conta uma vez só.
  if (!shouldSendAdsConversion(sendTo)) return;

  // Sem valor no envio: o valor fixo fica configurado na conta do Google Ads.
  void value;
  window.gtag("event", "conversion", { send_to: sendTo });
}

/**
 * Determina o contexto do serviço baseado na página atual
 */
function getServiceContext(): string {
  if (typeof window === "undefined") return "geral";
  const pathname = window.location.pathname;
  if (pathname.includes("vasectomia")) return "vasectomia";
  if (pathname.includes("andrologia")) return "andrologia";
  if (pathname.includes("preenchimento-peniano") || pathname.includes("engrossamento-peniano")) return "preenchimento_peniano";
  if (pathname.includes("estetica-intima")) return "estetica_intima";
  if (pathname.includes("glp1") || pathname.includes("canetas")) return "glp1";
  if (pathname.includes("cirurgia-robotica")) return "cirurgia_robotica";
  if (pathname.includes("litotripsia")) return "litotripsia";
  if (pathname.includes("biopsia")) return "biopsia";
  if (pathname === "/") return "marca";
  return "geral";
}

// ===== FUNÇÕES DE TRACKING POR TIPO =====

/**
 * Evento: lead_whatsapp
 */
export function trackLeadWhatsApp(source: string, campaign?: string) {
  fireGA4Event("lead_whatsapp", {
    event_category: "conversion",
    event_label: source,
    contact_method: "whatsapp",
    campaign: campaign || "organic",
  });
  fireGoogleAdsConversion("lead_whatsapp", 50.0);
}

/**
 * Evento: lead_doctoralia
 */
export function trackLeadDoctoralia(source: string, campaign?: string) {
  fireGA4Event("lead_doctoralia", {
    event_category: "conversion",
    event_label: source,
    contact_method: "doctoralia",
    campaign: campaign || "organic",
  });
  fireGoogleAdsConversion("lead_doctoralia", 80.0);
}

/**
 * Evento: lead_phone
 */
export function trackLeadPhone(source: string, phoneNumber?: string) {
  fireGA4Event("lead_phone", {
    event_category: "conversion",
    event_label: source,
    contact_method: "phone",
    phone_number: phoneNumber || "unknown",
  });
  fireGoogleAdsConversion("lead_phone", 50.0);
}

/**
 * Evento: lead_maps (secundário)
 */
export function trackLeadMaps(source: string, location?: string) {
  fireGA4Event("lead_maps", {
    event_category: "engagement",
    event_label: source,
    location: location || "unknown",
  });
}

// ===== LISTENER GLOBAL DE CLIQUES (FALLBACK) =====

/**
 * Detecta tipo de evento baseado na URL do link
 */
function getContactEventType(url: string): string | null {
  if (url.includes("wa.me") || url.includes("whatsapp") || url.includes("api.whatsapp")) {
    return "lead_whatsapp";
  }
  if (url.includes("doctoralia.com.br") || url.includes("rededorsaoluiz.com.br")) {
    return "lead_doctoralia";
  }
  if (url.startsWith("tel:")) {
    return "lead_phone";
  }
  if (url.includes("maps.google.com") || url.includes("maps.app.goo.gl") || url.includes("google.com/maps")) {
    return "lead_maps";
  }
  return null;
}

/**
 * Remove query string e fragmento de um link antes de enviá-lo à mensuração.
 * Links do WhatsApp carregam a mensagem pronta em ?text= (tema clínico, nome,
 * telefone ou e-mail digitados pelo visitante), que não pode ir ao Google.
 */
export function sanitizeLinkUrl(href: string): string {
  const cut = href.search(/[?#]/);
  return cut === -1 ? href : href.slice(0, cut);
}

/**
 * Inicializa listener global de cliques para captura automática de eventos de contato.
 * Funciona como fallback — captura cliques em links de contato mesmo sem onClick explícito.
 * Pode ser chamado mais de uma vez (o App chama a cada troca de rota): o ouvinte
 * é registrado uma vez só.
 */
let globalContactListenerReady = false;

export function initGlobalContactListener(): void {
  if (typeof window === "undefined" || globalContactListenerReady) return;
  globalContactListenerReady = true;

  const handleClick = (e: MouseEvent) => {
    // Encontrar o link mais próximo (pode ser o target ou um pai)
    const target = (e.target as HTMLElement).closest("a") as HTMLAnchorElement | null;
    if (!target || !target.href) return;

    const eventType = getContactEventType(target.href);
    if (!eventType) return;

    // A repetição com o onClick do botão é barrada por clique, em
    // shouldSendGa4Event (GA4) e shouldSendAdsConversion (Google Ads).
    fireGA4Event(eventType, {
      event_category: "conversion",
      event_label: `global_${window.location.pathname.replace(/\//g, "_")}`,
      contact_method: eventType.replace("lead_", ""),
      link_url: sanitizeLinkUrl(target.href),
      link_text: target.textContent?.trim()?.substring(0, 50) || "",
    });

    // Disparar conversão Google Ads
    const values: Record<string, number> = {
      lead_whatsapp: 50.0,
      lead_doctoralia: 80.0,
      lead_phone: 50.0,
      lead_maps: 0,
    };
    if (values[eventType]) {
      fireGoogleAdsConversion(eventType, values[eventType]);
    }
  };

  // Fase de bolha: o onClick do botão (com a origem) dispara antes; este ouvinte só cobre links sem onClick.
  document.addEventListener("click", handleClick);
}

// ===== WHATSAPP PARAMETRIZADO =====

/**
 * Assunto íntimo: a mensagem pronta não diz o motivo. Quem atende sabe pelo código "(Ref: AR-xx)".
 */
export const NEUTRAL_WHATSAPP_MESSAGE =
  "Olá! Gostaria de agendar uma consulta particular com o Dr. Felipe de Bulhões.";

/** Páginas educativas de assunto íntimo: o botão flutuante não cita o nome da página. */
export const isIntimateTopic = (page: string) =>
  /engrossamento-peniano|disfuncao-eretil|peyronie|protese-peniana|procedimentos-andrologicos|hipogonadismo|infertilidade/.test(page);

/**
 * Gera URL do WhatsApp com mensagem personalizada por página/campanha.
 * Inclui UTM/gclid tracking na mensagem quando disponível.
 */
export function getWhatsAppUrl(options: {
  phone?: string;
  page: string;
  campaign?: string;
  customMessage?: string;
}): string {
  const { phone = "5511981124455", page, campaign, customMessage } = options;

  const messages: Record<string, string> = {
    "vasectomia": "Olá! Gostaria de agendar uma consulta sobre vasectomia sem bisturi com o Dr. Felipe de Bulhões.",
    "vasectomia-sem-bisturi": "Olá! Gostaria de agendar uma consulta sobre vasectomia sem bisturi com o Dr. Felipe de Bulhões.",
    "andrologia": "Olá! Gostaria de agendar uma consulta de andrologia com o Dr. Felipe de Bulhões.",
    "andrologia-performance-masculina": "Olá! Gostaria de agendar uma consulta sobre saúde e performance masculina com o Dr. Felipe de Bulhões.",
    "estetica-intima": NEUTRAL_WHATSAPP_MESSAGE,
    "estetica-intima-masculina": NEUTRAL_WHATSAPP_MESSAGE,
    "preenchimento-peniano": NEUTRAL_WHATSAPP_MESSAGE,
    "engrossamento-peniano": NEUTRAL_WHATSAPP_MESSAGE,
    "campinas": "Olá! Gostaria de agendar uma consulta com o Dr. Felipe de Bulhões em Campinas.",
    "homepage": "Olá! Gostaria de agendar uma consulta com o Dr. Felipe de Bulhões.",
    "guia-glp1": "Olá! Gostaria de agendar uma consulta sobre canetas GLP-1 e saúde masculina com o Dr. Felipe de Bulhões.",
    "default": "Olá! Gostaria de agendar uma consulta com o Dr. Felipe de Bulhões.",
  };

  const baseMessage = customMessage || messages[page] || messages[campaign || ""] || messages["default"];
  // Código discreto do assunto (Ref: AR-xx) para a Bianca e o Gabriel não perguntarem de novo.
  // e a origem da visita: "(Ref: AR-xx · ORIGEM)", mais a linha "[via: …]".
  const finalMessage = withOriginRef(baseMessage, topicPath(page)) + originViaLine();

  return `https://wa.me/${phone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(finalMessage)}`;
}

const SEARCH_TOPIC_KEY = "busca_ultima_pagina";
/** Avisa o App que o assunto da busca mudou, para a página aberta refazer os links de WhatsApp. */
export const SEARCH_TOPIC_EVENT = "busca-assunto-mudou";

/** Guarda, só nesta aba, a página que a pessoa escolheu na busca do site. */
export function rememberSearchedPage(path: string): void {
  if (searchedPage() === path) return;
  try {
    sessionStorage.setItem(SEARCH_TOPIC_KEY, path);
  } catch {
    /* navegação privada ou armazenamento bloqueado: segue sem lembrar */
    return;
  }
  window.dispatchEvent(new Event(SEARCH_TOPIC_EVENT));
}

function searchedPage(): string {
  try {
    return sessionStorage.getItem(SEARCH_TOPIC_KEY) ?? "";
  } catch {
    return "";
  }
}

/**
 * Candidatos para achar o código do assunto, em ordem: a página aberta, o nome da
 * origem do botão e, por último, a página que a pessoa escolheu na busca do site.
 */
export function topicPath(page = ""): string {
  if (typeof window === "undefined") return page;
  return `${window.location.pathname} ${page} ${searchedPage()}`;
}

/**
 * Mensagens de WhatsApp para Campinas Day Hospital
 */
export function getWhatsAppCampinasUrl(page: string): string {
  return getWhatsAppUrl({
    phone: "5511981124455",
    page,
    campaign: "campinas",
  });
}
