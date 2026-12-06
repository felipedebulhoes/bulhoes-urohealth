import { useEffect } from "react";
import { useLocation } from "wouter";
import { hasMarketingConsent } from "@/lib/consent";
import { isIndexableSitePath } from "@shared/siteRoutes";

const PIXEL_ID = "1730608694762791";
const SCRIPT_ID = "meta-pixel-script";
const allowedHosts: Record<string, true> = {
  "felipebulhoes.com": true,
  "www.felipebulhoes.com": true,
  "felipebulhoes.com.br": true,
  "www.felipebulhoes.com.br": true,
  "bulhoesurohealth.com": true,
  "www.bulhoesurohealth.com": true,
  "drfelipebulhoesurologia.com.br": true,
  "www.drfelipebulhoesurologia.com.br": true,
};
const institutionalPaths: Record<string, true> = {
  "/": true,
  "/sobre": true,
  "/contato": true,
  "/agendamento": true,
  "/consultorios": true,
  "/privacidade": true,
  "/termos-de-uso": true,
};

type PixelFunction = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue?: unknown[][];
  push?: PixelFunction;
  loaded?: boolean;
  version?: string;
  /** Impede o fbevents.js de mandar PageView sozinho a cada troca de página. */
  disablePushState?: boolean;
};

/** Última página institucional já contada, para não mandar PageView duas vezes. */
let lastTrackedPath: string | null = null;

function getPixelWindow() {
  return window as Window & { fbq?: PixelFunction; _fbq?: PixelFunction };
}

function currentPath() {
  return window.location.pathname.replace(/\/+$/, "") || "/";
}

function isInstitutionalPage() {
  return Boolean(allowedHosts[window.location.hostname] && institutionalPaths[currentPath()]);
}

/**
 * Manda PageView só em página institucional, com consentimento de marketing.
 * Vale para a primeira página e para a navegação dentro do site. Páginas de
 * assunto de saúde nunca são contadas: o PageView automático do fbevents.js
 * (pushState) fica desligado e só este código decide quando contar.
 */
function loadPixel() {
  if (!isInstitutionalPage()) return;
  const path = currentPath();
  if (lastTrackedPath === path) return;
  const browser = getPixelWindow();

  if (!browser.fbq) {
    const fbq = function (...args: unknown[]) {
      if (fbq.callMethod) fbq.callMethod(...args);
      else fbq.queue?.push(args);
    } as PixelFunction;
    fbq.queue = [];
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = "2.0";
    fbq.disablePushState = true;
    browser.fbq = fbq;
    browser._fbq = fbq;
    // Este código só roda com consentimento de marketing. A concessão precisa vir
    // antes do init: negar o consentimento aqui trava a fila do fbevents.js e nada é
    // enviado para quem já tinha aceitado os cookies numa visita anterior.
    fbq("consent", "grant");
    fbq("set", "autoConfig", false, PIXEL_ID);
    fbq("init", PIXEL_ID);

    const script = document.createElement("script");
    script.id = SCRIPT_ID;
    script.async = true;
    script.src = "https://connect.facebook.net/en_US/fbevents.js";
    document.head.appendChild(script);
  }

  browser.fbq?.("consent", "grant");
  browser.fbq?.("track", "PageView");
  lastTrackedPath = path;
}

/** Última página avisada pelo servidor, para não avisar duas vezes seguidas. */
let lastServerPath: string | null = null;

/**
 * Páginas de assunto (serviços, guias, blog): o Pixel não roda aqui. O site só
 * pede ao próprio servidor que avise a Meta de uma visita ao domínio. O pedido
 * não leva o endereço, o título nem o assunto da página (ver server/metaVisit.ts).
 */
function notifyServerVisit() {
  const path = currentPath();
  if (!allowedHosts[window.location.hostname] || institutionalPaths[path]) return;
  if (!isIndexableSitePath(path) || lastServerPath === path) return;
  lastServerPath = path;
  postToServer("visita");
}

/** O pedido leva só o tipo, um identificador do evento e o _fbp. Nunca o endereço. */
function postToServer(tipo: "visita" | "whatsapp") {
  const fbp = document.cookie.match(/(?:^|;\s*)_fbp=(fb\.[0-9.]+)/)?.[1];
  const id = crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
  fetch("/registro/visita", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id, tipo, ...(fbp ? { fbp } : {}) }),
    keepalive: true,
    referrerPolicy: "origin",
  }).catch(() => undefined);
}

/**
 * Clique em qualquer link de WhatsApp numa página institucional, com
 * consentimento: avisa a Meta com o evento personalizado que o conjunto de
 * dados já conhece. O nome é neutro e o evento vai sem parâmetros (nada da
 * mensagem, do código de origem ou do assunto). O evento padrão "Contact" não
 * serve: a Meta o bloqueia para a categoria deste site.
 */
export const WHATSAPP_CLICK_EVENT = "Contato Via Whatsapp";

function onWhatsAppClick(event: MouseEvent) {
  const link = (event.target as Element | null)?.closest?.("a[href]");
  const href = link?.getAttribute("href") ?? "";
  if (!/^https?:\/\/(wa\.me|api\.whatsapp\.com)\//.test(href)) return;
  if (!hasMarketingConsent()) return;
  if (isInstitutionalPage()) {
    getPixelWindow().fbq?.("trackCustom", WHATSAPP_CLICK_EVENT);
    return;
  }
  // Páginas de assunto: o servidor avisa, sem dizer de qual página veio o clique.
  if (allowedHosts[window.location.hostname] && isIndexableSitePath(currentPath())) postToServer("whatsapp");
}

export default function MetaPixel() {
  const [location] = useLocation();

  useEffect(() => {
    document.addEventListener("click", onWhatsAppClick, true);
    return () => document.removeEventListener("click", onWhatsAppClick, true);
  }, []);

  useEffect(() => {
    const sync = () => {
      if (hasMarketingConsent()) {
        loadPixel();
        notifyServerVisit();
      } else getPixelWindow().fbq?.("consent", "revoke");
    };

    sync();
    window.addEventListener("cookie_consent_updated", sync);
    return () => window.removeEventListener("cookie_consent_updated", sync);
  }, [location]);

  useEffect(() => {
    // Saiu da página contada: na volta a ela, conta de novo.
    if (lastTrackedPath && lastTrackedPath !== currentPath()) lastTrackedPath = null;
    if (lastServerPath && lastServerPath !== currentPath()) lastServerPath = null;
  }, [location]);

  return null;
}
