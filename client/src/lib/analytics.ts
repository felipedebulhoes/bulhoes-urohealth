/**
 * Google Analytics 4 + Google Ads — Event Tracking Utilities
 * GA4 ID: G-PJHFGVQPS6
 * Google Ads ID: AW-18050357375
 * Conversão única "Clique no WhatsApp" (desde 12/12/2026): uoGoCJq7iMsdEP-wip9D.
 * Só o contato pelo WhatsApp vai ao Google Ads; o valor (R$ 1, fixo) fica na conta.
 *
 * Eventos de conversão rastreados:
 * - generate_lead: quando um lead é captado pelo chat
 * - contact_whatsapp: clique no botão de WhatsApp
 * - contact_doctoralia: clique no botão de agendamento Doctoralia
 * - contact_phone: clique no botão de telefone
 * - chat_open: quando o chat é aberto
 * - page_view_educational: visualização de página educativa
 * - cta_click: clique em qualquer CTA de agendamento
 * - share_content: compartilhamento de conteúdo por plataforma
 */

import { hasAnalyticsConsent, hasMarketingConsent } from "./consent";

// Tipagem global para Google tags.
declare global {
  interface Window {
    gtag: (...args: any[]) => void;
    dataLayer: any[];
  }
}

// Google Ads Conversion IDs
const GOOGLE_ADS_CONVERSION_ID = "AW-18050357375";
const GOOGLE_ADS_CONVERSION_LABEL = "uoGoCJq7iMsdEP-wip9D"; // "Clique no WhatsApp"
const GOOGLE_ADS_SEND_TO = `${GOOGLE_ADS_CONVERSION_ID}/${GOOGLE_ADS_CONVERSION_LABEL}`;

/**
 * Dispara todos os eventos de conversão do formulário WhatsApp:
 * - conversão Google Ads agregada, sem identificadores pessoais
 * - lead_form_submit, contact_whatsapp, lead_whatsapp
 * Não envia evento ao Meta Pixel: uma solicitação de contato em contexto de
 * saúde pode refletir interesse em atendimento médico.
 * Retorna uma Promise que resolve após o delay técnico (800ms).
 */
export function fireFormConversionEvents(): void {
  // O formulário termina abrindo o WhatsApp: conta como "Clique no WhatsApp".
  trackGoogleAdsWhatsAppConversion();

  if (typeof window !== "undefined" && window.gtag && hasAnalyticsConsent()) {
    window.gtag("event", "lead_form_submit", {
      event_category: "conversion",
      contact_method: "whatsapp",
    });
    window.gtag("event", "contact_whatsapp", {
      event_category: "contact",
      contact_method: "whatsapp",
    });
    window.gtag("event", "lead_whatsapp", {
      event_category: "conversion",
      contact_method: "whatsapp",
    });
  }
}

/**
 * Envia um evento personalizado para o GA4
 */
export function trackEvent(
  eventName: string,
  params?: Record<string, string | number | boolean>
) {
  if (typeof window !== "undefined" && window.gtag && hasAnalyticsConsent() && shouldSendGa4Event(eventName)) {
    window.gtag("event", eventName, params);
  }
}

/**
 * Um clique num botão de contato passa por dois caminhos: o onClick do botão
 * (trackWhatsAppClick e afins) e o ouvinte global de cliques (tracking.ts).
 * Os dois mandavam a conversão ao Google Ads, e o mesmo clique contava duas vezes.
 * Esta trava é presa ao próprio clique (o evento do navegador em andamento):
 * o mesmo clique manda uma conversão só; cliques diferentes contam cada um,
 * mesmo se forem seguidos.
 */
const adsSentForClick = new WeakSet<Event>();

export function shouldSendAdsConversion(_sendTo: string, currentEvent: Event | undefined = currentClickEvent()): boolean {
  if (!currentEvent) return true;
  if (adsSentForClick.has(currentEvent)) return false;
  adsSentForClick.add(currentEvent);
  return true;
}

/**
 * A mesma trava, para o GA4. O ouvinte global e o onClick do botão mandavam o
 * mesmo evento (ex.: lead_whatsapp) no mesmo clique. Aqui o mesmo clique manda
 * cada nome de evento uma vez só. Nomes diferentes no mesmo clique passam.
 * Sem clique em andamento (página de redirecionamento, chat, temporizador),
 * nada é bloqueado.
 */
const ga4SentForClick = new WeakMap<Event, Set<string>>();

export function shouldSendGa4Event(eventName: string, currentEvent: Event | undefined = currentClickEvent()): boolean {
  if (!currentEvent) return true;
  const sent = ga4SentForClick.get(currentEvent) ?? new Set<string>();
  if (sent.has(eventName)) return false;
  sent.add(eventName);
  ga4SentForClick.set(currentEvent, sent);
  return true;
}

function currentClickEvent(): Event | undefined {
  if (typeof window === "undefined") return undefined;
  const ev = (window as unknown as { event?: Event }).event;
  return ev && ev.type === "click" ? ev : undefined;
}

/**
 * Conversão "Clique no WhatsApp" no Google Ads. É a única conversão do site:
 * chat, Doctoralia, telefone e botões de agendamento não mandam nada ao Google Ads.
 * Sem valor no envio: o valor fixo fica configurado na conta.
 */
export function trackGoogleAdsWhatsAppConversion() {
  if (typeof window !== "undefined" && window.gtag && hasMarketingConsent()) {
    if (!shouldSendAdsConversion(GOOGLE_ADS_SEND_TO)) return;
    window.gtag("event", "conversion", { send_to: GOOGLE_ADS_SEND_TO });
  }
}

/**
 * Rastreia a captação de um lead pelo chat
 * Evento no GA4; não vai ao Google Ads. A origem clínica não é enviada ao Meta.
 *
 * LGPD (art. 11, dado de saúde): o rótulo é fixo. Nunca envie o motivo da
 * consulta, sintomas, texto digitado, nome, telefone ou e-mail do visitante.
 * A função recebe só a unidade preferida para impedir esse envio por engano.
 */
export function trackLeadGenerated(data: { location?: string } = {}) {
  trackEvent("generate_lead", {
    event_category: "conversion",
    event_label: "chat_lead",
    lead_source: "ai_chat",
    preferred_location: data.location || "not_specified",
  });
}

/**
 * Rastreia clique no WhatsApp
 * Dispara conversão no GA4 (contact_whatsapp + lead_whatsapp) e no Google Ads.
 */
export function trackWhatsAppClick(source: string) {
  trackEvent("contact_whatsapp", {
    event_category: "contact",
    event_label: source,
    contact_method: "whatsapp",
  });
  trackEvent("lead_whatsapp", {
    event_category: "conversion",
    event_label: source,
    contact_method: "whatsapp",
  });
  trackGoogleAdsWhatsAppConversion();
}

/**
 * Rastreia clique na Doctoralia
 * Eventos no GA4 (contact_doctoralia + lead_doctoralia); não vai ao Google Ads.
 */
export function trackDoctoraliaClick(source: string) {
  trackEvent("contact_doctoralia", {
    event_category: "contact",
    event_label: source,
    contact_method: "doctoralia",
  });
  trackEvent("lead_doctoralia", {
    event_category: "conversion",
    event_label: source,
    contact_method: "doctoralia",
  });
}

/**
 * Rastreia clique no telefone
 * Eventos no GA4 (lead_phone); não vai ao Google Ads
 */
export function trackPhoneClick(source: string) {
  // Evento legado (manter para compatibilidade)
  trackEvent("contact_phone", {
    event_category: "contact",
    event_label: source,
    contact_method: "phone",
  });
  // Evento GA4 de conversão
  trackEvent("lead_phone", {
    event_category: "conversion",
    event_label: source,
    contact_method: "phone",
  });
}

/**
 * Rastreia clique em Google Maps / rotas (secundário)
 */
export function trackMapsClick(source: string, location?: string) {
  trackEvent("lead_maps", {
    event_category: "engagement",
    event_label: source,
    location: location || "unknown",
  });
  // Não dispara conversão Google Ads (evento secundário)
}

/**
 * Rastreia abertura do chat
 */
export function trackChatOpen() {
  trackEvent("chat_open", {
    event_category: "engagement",
    event_label: "ai_chat_widget",
  });
}

/**
 * Rastreia visualização de página educativa
 */
export function trackEducationalPageView(pageTitle: string, pagePath: string) {
  trackEvent("page_view_educational", {
    event_category: "content",
    event_label: pageTitle,
    page_path: pagePath,
  });
}

/**
 * Rastreia clique em CTA de agendamento
 * Evento no GA4; não vai ao Google Ads
 */
export function trackCtaClick(ctaType: string, source: string) {
  trackEvent("cta_click", {
    event_category: "conversion",
    event_label: ctaType,
    cta_source: source,
  });
}

/**
 * Rastreia compartilhamentos sem enviar título, texto clínico ou dados pessoais.
 */
export function trackSocialShare(platform: string, source: string) {
  trackEvent("share_content", {
    event_category: "engagement",
    method: platform,
    content_type: "website_content",
    content_source: source,
    page_path: typeof window !== "undefined" ? window.location.pathname : "",
  });
}

/**
 * Rastreia a seleção de um conteúdo relacionado sem enviar títulos, termos
 * clínicos digitados ou qualquer dado identificável do visitante.
 */
export function trackRelatedContentClick(source: string, destinationPath: string) {
  trackEvent("select_content", {
    event_category: "engagement",
    content_type: "related_content",
    content_source: source,
    item_id: destinationPath,
    page_path: typeof window !== "undefined" ? window.location.pathname : "",
  });
}

type PrototypeEventName =
  | "prototype_page_view"
  | "journey_entry_selected"
  | "topic_hub_open"
  | "prototype_section_view"
  | "faq_open"
  | "cta_schedule"
  | "cta_whatsapp"
  | "email_contact_submit"
  | "guide_download"
  | "faq_helpful"
  | "faq_search"
  | "mens_health_filter";

/**
 * Eventos de validação do protótipo. Envia apenas identificadores fixos de
 * interface; nunca respostas, sintomas, diagnósticos ou texto digitado.
 */
export function trackPrototypeEvent(
  eventName: PrototypeEventName,
  componentId: string,
  itemId: string = "not_applicable"
) {
  trackEvent(eventName, {
    event_category: "prototype_validation",
    component_id: componentId,
    item_id: itemId,
    page_path: typeof window !== "undefined" ? window.location.pathname : "",
  });
}
