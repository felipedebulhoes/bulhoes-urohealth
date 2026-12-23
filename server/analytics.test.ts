import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

// Mock window.gtag
const mockGtag = vi.fn();

describe("Google Analytics 4 — Event Tracking", () => {
  beforeEach(() => {
    const consent = JSON.stringify({
      version: "2.0",
      analytics: true,
      marketing: true,
      timestamp: Date.now(),
    });
    // Setup global gtag mock
    (globalThis as any).window = {
      gtag: mockGtag,
      dataLayer: [],
      location: { pathname: "/test" },
      localStorage: {
        getItem: (key: string) => (key === "lgpd_consent" ? consent : null),
      },
    };
  });

  afterEach(() => {
    vi.clearAllMocks();
    delete (globalThis as any).window;
  });

  it("should export all tracking functions", async () => {
    const analytics = await import("@/lib/analytics");
    expect(analytics.trackEvent).toBeDefined();
    expect(analytics.trackLeadGenerated).toBeDefined();
    expect(analytics.trackWhatsAppClick).toBeDefined();
    expect(analytics.trackDoctoraliaClick).toBeDefined();
    expect(analytics.trackPhoneClick).toBeDefined();
    expect(analytics.trackChatOpen).toBeDefined();
    expect(analytics.trackEducationalPageView).toBeDefined();
    expect(analytics.trackCtaClick).toBeDefined();
  });

  it("should call gtag with correct event name and params via trackEvent", async () => {
    const { trackEvent } = await import("@/lib/analytics");
    trackEvent("test_event", { key: "value" });
    expect(mockGtag).toHaveBeenCalledWith("event", "test_event", { key: "value" });
  });

  it("should track lead generation with a fixed label and no health or personal data", async () => {
    const { trackLeadGenerated } = await import("@/lib/analytics");
    trackLeadGenerated({ location: "Campinas" });
    expect(mockGtag).toHaveBeenCalledWith("event", "generate_lead", {
      event_category: "conversion",
      event_label: "chat_lead",
      lead_source: "ai_chat",
      preferred_location: "Campinas",
    });
  });

  it("should track WhatsApp clicks with contact_whatsapp event", async () => {
    const { trackWhatsAppClick } = await import("@/lib/analytics");
    trackWhatsAppClick("hero_section");
    expect(mockGtag).toHaveBeenCalledWith("event", "contact_whatsapp", {
      event_category: "contact",
      event_label: "hero_section",
      contact_method: "whatsapp",
    });
  });

  it("should track Doctoralia clicks with contact_doctoralia event", async () => {
    const { trackDoctoraliaClick } = await import("@/lib/analytics");
    trackDoctoraliaClick("contact_section");
    expect(mockGtag).toHaveBeenCalledWith("event", "contact_doctoralia", {
      event_category: "contact",
      event_label: "contact_section",
      contact_method: "doctoralia",
    });
  });

  it("should track phone clicks with contact_phone event", async () => {
    const { trackPhoneClick } = await import("@/lib/analytics");
    trackPhoneClick("footer");
    expect(mockGtag).toHaveBeenCalledWith("event", "contact_phone", {
      event_category: "contact",
      event_label: "footer",
      contact_method: "phone",
    });
  });

  it("should track chat open with chat_open event", async () => {
    const { trackChatOpen } = await import("@/lib/analytics");
    trackChatOpen();
    expect(mockGtag).toHaveBeenCalledWith("event", "chat_open", {
      event_category: "engagement",
      event_label: "ai_chat_widget",
    });
  });

  it("should track educational page views with page_view_educational event", async () => {
    const { trackEducationalPageView } = await import("@/lib/analytics");
    trackEducationalPageView("Infertilidade Masculina", "/educativo/infertilidade-masculina");
    expect(mockGtag).toHaveBeenCalledWith("event", "page_view_educational", {
      event_category: "content",
      event_label: "Infertilidade Masculina",
      page_path: "/educativo/infertilidade-masculina",
    });
  });

  it("should track CTA clicks with cta_click event", async () => {
    const { trackCtaClick } = await import("@/lib/analytics");
    trackCtaClick("agendar_consulta", "header_desktop");
    expect(mockGtag).toHaveBeenCalledWith("event", "cta_click", {
      event_category: "conversion",
      event_label: "agendar_consulta",
      cta_source: "header_desktop",
    });
  });

  it("should handle missing gtag gracefully (no error thrown)", async () => {
    // Remove gtag from window
    (globalThis as any).window = { dataLayer: [], location: { pathname: "/" } };
    const { trackEvent } = await import("@/lib/analytics");
    expect(() => trackEvent("test_event")).not.toThrow();
  });

  it("should use default values when optional params are missing in trackLeadGenerated", async () => {
    const { trackLeadGenerated } = await import("@/lib/analytics");
    trackLeadGenerated();
    expect(mockGtag).toHaveBeenCalledWith("event", "generate_lead", {
      event_category: "conversion",
      event_label: "chat_lead",
      lead_source: "ai_chat",
      preferred_location: "not_specified",
    });
  });
});

describe("Google Ads: um clique conta uma vez só", () => {
  it("o mesmo clique manda uma conversão só; cliques diferentes contam cada um", async () => {
    const { shouldSendAdsConversion } = await import("../client/src/lib/analytics");
    const sendTo = "AW-teste/rotulo-dedupe";
    const primeiroClique = { type: "click" } as Event;
    const segundoClique = { type: "click" } as Event;
    expect(shouldSendAdsConversion(sendTo, primeiroClique)).toBe(true);
    expect(shouldSendAdsConversion(sendTo, primeiroClique)).toBe(false);
    expect(shouldSendAdsConversion(sendTo, segundoClique)).toBe(true);
    // Sem clique em andamento (ex.: lead do chat), nada é bloqueado.
    expect(shouldSendAdsConversion(sendTo, undefined)).toBe(true);
    expect(shouldSendAdsConversion(sendTo, undefined)).toBe(true);
  });
});

describe("GA4: o mesmo clique manda cada evento uma vez só", () => {
  it("mesmo clique e mesmo nome: a segunda chamada é barrada", async () => {
    const { shouldSendGa4Event } = await import("../client/src/lib/analytics");
    const clique = { type: "click" } as Event;
    expect(shouldSendGa4Event("lead_whatsapp", clique)).toBe(true);
    expect(shouldSendGa4Event("lead_whatsapp", clique)).toBe(false);
    expect(shouldSendGa4Event("lead_whatsapp", clique)).toBe(false);
  });

  it("mesmo clique e nomes diferentes: os dois passam", async () => {
    const { shouldSendGa4Event } = await import("../client/src/lib/analytics");
    const clique = { type: "click" } as Event;
    expect(shouldSendGa4Event("contact_whatsapp", clique)).toBe(true);
    expect(shouldSendGa4Event("lead_whatsapp", clique)).toBe(true);
    expect(shouldSendGa4Event("contact_whatsapp", clique)).toBe(false);
  });

  it("sem clique em andamento, nada é barrado", async () => {
    const { shouldSendGa4Event } = await import("../client/src/lib/analytics");
    expect(shouldSendGa4Event("lead_whatsapp", undefined)).toBe(true);
    expect(shouldSendGa4Event("lead_whatsapp", undefined)).toBe(true);
  });

  it("cliques diferentes contam cada um", async () => {
    const { shouldSendGa4Event } = await import("../client/src/lib/analytics");
    const primeiroClique = { type: "click" } as Event;
    const segundoClique = { type: "click" } as Event;
    expect(shouldSendGa4Event("lead_whatsapp", primeiroClique)).toBe(true);
    expect(shouldSendGa4Event("lead_whatsapp", segundoClique)).toBe(true);
  });

  it("a trava do GA4 não gasta a trava do Google Ads no mesmo clique", async () => {
    const { shouldSendGa4Event, shouldSendAdsConversion } = await import("../client/src/lib/analytics");
    const clique = { type: "click" } as Event;
    expect(shouldSendGa4Event("lead_whatsapp", clique)).toBe(true);
    expect(shouldSendAdsConversion("AW-teste/rotulo-ga4", clique)).toBe(true);
    expect(shouldSendAdsConversion("AW-teste/rotulo-ga4", clique)).toBe(false);
  });
});

describe("GA4: o evento do botão vence o do ouvinte geral", () => {
  it("o ouvinte geral de cliques fica na fase de bolha, depois do onClick do botão", async () => {
    const fs = await import("node:fs");
    const tracking = fs.readFileSync("client/src/lib/tracking.ts", "utf8");
    expect(tracking).toContain('document.addEventListener("click", handleClick);');
    expect(tracking).not.toContain('document.addEventListener("click", handleClick, true)');
  });

  it("a página de redirecionamento da Doctoralia não repete os eventos", async () => {
    const fs = await import("node:fs");
    const pagina = fs.readFileSync("client/src/pages/AgendarDoctoralia.tsx", "utf8");
    expect(pagina).toContain('trackDoctoraliaClick("redirect_page")');
    expect(pagina).not.toContain("trackEvent(");
  });
});

describe("Google Ads: só o clique no WhatsApp vira conversão", () => {
  it("usa o rótulo novo e nenhum outro envio leva o rótulo removido", async () => {
    const fs = await import("node:fs");
    const analytics = fs.readFileSync("client/src/lib/analytics.ts", "utf8");
    const tracking = fs.readFileSync("client/src/lib/tracking.ts", "utf8");
    expect(analytics + tracking).not.toContain("1tRMCJ6z3ZscEP-wip9D");
    expect(analytics).toContain('GOOGLE_ADS_CONVERSION_LABEL = "uoGoCJq7iMsdEP-wip9D"');
    expect(tracking).toContain('lead_whatsapp: "uoGoCJq7iMsdEP-wip9D"');
    expect(tracking).toMatch(/lead_doctoralia: ""/);
    expect(tracking).toMatch(/lead_phone: ""/);
    expect(tracking).toMatch(/lead_chat: ""/);
  });
});
