import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { runInNewContext } from "node:vm";
import {
  CONSENT_STORAGE_KEY,
  CONSENT_VERSION,
  restoreConsent,
  saveConsent,
  watchConsentFromOtherTabs,
} from "@/lib/consent";

const projectRoot = resolve(import.meta.dirname, "..");
const readSource = (path: string) => readFileSync(resolve(projectRoot, path), "utf8");

describe("restauração do consentimento no carregamento", () => {
  const script = [...readSource("client/index.html").matchAll(/<script>([\s\S]*?)<\/script>/g)]
    .find(([, source]) => source.includes("gtag('consent', 'default'"))![1];
  const saved = (analytics: unknown, marketing: unknown, version = CONSENT_VERSION) =>
    JSON.stringify({ version, analytics, marketing, timestamp: 123 });
  const denied = {
    analytics_storage: "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  };

  afterEach(() => vi.unstubAllGlobals());

  function loadPage(raw: string | null, blocked = false) {
    const browser = {
      get localStorage() {
        if (blocked) throw new Error("Armazenamento bloqueado");
        return { getItem: (key: string) => key === CONSENT_STORAGE_KEY ? raw : null };
      },
      fbq: vi.fn(),
      dataLayer: [] as IArguments[],
    };
    vi.stubGlobal("window", browser);
    runInNewContext("window = this;\n" + script, browser);
    return browser;
  }

  it.each([
    ["visitante novo", null, false],
    ["rejeição", saved(false, false), false],
    ["versão antiga", saved(true, true, "1.0"), false],
    ["JSON inválido", "{", false],
    ["valores não booleanos", saved("true", 1), false],
    ["armazenamento bloqueado", null, true],
  ] as const)("mantém tudo negado em caso de %s", (_, raw, blocked) => {
    const browser = loadPage(raw, blocked);
    restoreConsent();
    const commands = browser.dataLayer.map(args => Array.from(args));
    expect(commands[0]).toEqual(["consent", "default", { ...denied, wait_for_update: 500 }]);
    expect(commands.filter(([type]) => type === "consent")).toHaveLength(1);
    expect(commands.some(([type]) => type === "config")).toBe(true);
    expect(browser.fbq).toHaveBeenCalledWith("consent", "revoke");
  });

  it.each([[true, false], [false, true], [true, true]])(
    "restaura antes da configuração do Google (analytics=%s, marketing=%s)",
    (analytics, marketing) => {
      const browser = loadPage(saved(analytics, marketing));
      const commands = browser.dataLayer.map(args => Array.from(args));
      expect(commands[0]).toEqual(["consent", "default", { ...denied, wait_for_update: 500 }]);
      expect(commands[1]).toEqual(["consent", "update", {
        ...denied,
        analytics_storage: analytics ? "granted" : "denied",
        ad_storage: marketing ? "granted" : "denied",
      }]);
      expect(commands.findIndex(([type]) => type === "config")).toBeGreaterThan(1);
      restoreConsent();
      expect(browser.dataLayer).toHaveLength(commands.length);
      expect(browser.fbq).toHaveBeenCalledWith("consent", marketing ? "grant" : "revoke");
    }
  );

  it("sincroniza o Google no bootstrap se a atualização inicial não ocorreu e o Pixel ainda não existe", () => {
    const gtag = vi.fn();
    vi.stubGlobal("window", { gtag, localStorage: { getItem: () => saved(true, false) } });
    restoreConsent();
    expect(gtag).toHaveBeenCalledWith("consent", "update", { ...denied, analytics_storage: "granted" });
  });

  it("honra a revogação entre a leitura inicial e a montagem do app", () => {
    const browser = loadPage(saved(true, true));
    vi.spyOn(browser, "localStorage", "get").mockReturnValue({ getItem: () => saved(false, false) });
    restoreConsent();
    expect(Array.from(browser.dataLayer.at(-1)!)).toEqual(["consent", "update", denied]);
    expect(browser.fbq).toHaveBeenCalledWith("consent", "revoke");
  });
});

describe("revogação do consentimento", () => {
  afterEach(() => vi.unstubAllGlobals());

  const thirdParty = ["_ga", "_ga_PJHFGVQPS6", "_gid", "_gcl_au", "_gcl_aw", "_fbp", "_fbc"];

  /** Navegador mínimo: o cookie só sai quando o domínio informado é o mesmo da gravação. */
  function openTab(choice: { analytics: boolean; marketing: boolean } | null, hostname = "www.felipebulhoes.com") {
    const jar = new Map<string, string>([["sidebar_state", ""], ["_gatilho", ""]]);
    for (const name of thirdParty) jar.set(name, "felipebulhoes.com");
    const stored = new Map<string, string>();
    const write = (value: typeof choice) =>
      value && stored.set(CONSENT_STORAGE_KEY, JSON.stringify({ version: CONSENT_VERSION, timestamp: 1, ...value }));
    write(choice);
    const tab = Object.assign(new EventTarget(), {
      gtag: vi.fn(),
      fbq: vi.fn(),
      location: { hostname },
      localStorage: {
        getItem: (key: string) => stored.get(key) ?? null,
        setItem: (key: string, value: string) => stored.set(key, value),
        removeItem: (key: string) => stored.delete(key),
      },
    });
    vi.stubGlobal("window", tab);
    vi.stubGlobal("document", {
      get cookie() {
        return [...jar.keys()].map(name => `${name}=1`).join("; ");
      },
      set cookie(text: string) {
        expect(text).toContain("expires=Thu, 01 Jan 1970");
        const name = text.split("=")[0];
        if (jar.get(name) === (text.match(/domain=([^;]+)/)?.[1] ?? "")) jar.delete(name);
      },
    });
    return { tab, write, cookies: () => [...jar.keys()].filter(name => thirdParty.includes(name)), jar };
  }

  it("apaga os cookies do Google e da Meta só da categoria negada", () => {
    const { cookies, jar } = openTab({ analytics: true, marketing: true });
    restoreConsent();
    expect(cookies()).toEqual(thirdParty);

    saveConsent({ analytics: true, marketing: false });
    expect(cookies()).toEqual(["_ga", "_ga_PJHFGVQPS6", "_gid"]);

    saveConsent({ analytics: false, marketing: false });
    expect(cookies()).toEqual([]);
    expect([...jar.keys()]).toEqual(["sidebar_state", "_gatilho"]);
  });

  it("apaga, na visita seguinte, o que sobrou de uma revogação antiga", () => {
    const { cookies } = openTab({ analytics: false, marketing: false }, "felipebulhoes.com");
    restoreConsent();
    expect(cookies()).toEqual([]);
  });

  it("aplica nesta aba a revogação feita em outra", () => {
    const { tab, write, cookies } = openTab({ analytics: true, marketing: true });
    const updated = vi.fn();
    tab.addEventListener("cookie_consent_updated", updated);
    watchConsentFromOtherTabs();
    const storage = (key: string | null) => tab.dispatchEvent(Object.assign(new Event("storage"), { key }));

    storage("outra_chave");
    expect(tab.gtag).not.toHaveBeenCalled();

    write({ analytics: false, marketing: false });
    storage(CONSENT_STORAGE_KEY);
    expect(tab.gtag).toHaveBeenLastCalledWith("consent", "update", {
      analytics_storage: "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
    expect(tab.fbq).toHaveBeenLastCalledWith("consent", "revoke");
    expect(updated).toHaveBeenCalledTimes(1);
    expect(cookies()).toEqual([]);
  });

  it("nega tudo quando o armazenamento inteiro é apagado em outra aba", () => {
    const { tab } = openTab(null);
    watchConsentFromOtherTabs();
    tab.dispatchEvent(Object.assign(new Event("storage"), { key: null }));
    expect(tab.fbq).toHaveBeenLastCalledWith("consent", "revoke");
  });

  it("leva o aceite às outras abas sem contar visita nelas", () => {
    const { tab, write, cookies } = openTab(null);
    const updated = vi.fn();
    tab.addEventListener("cookie_consent_updated", updated);
    watchConsentFromOtherTabs();
    write({ analytics: true, marketing: true });
    tab.dispatchEvent(Object.assign(new Event("storage"), { key: CONSENT_STORAGE_KEY }));
    expect(tab.gtag).toHaveBeenLastCalledWith("consent", "update", {
      analytics_storage: "granted",
      ad_storage: "granted",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
    expect(updated).not.toHaveBeenCalled();
    expect(cookies()).toEqual(thirdParty);
  });

  it("relê a escolha na página reaberta pelo voltar do navegador", () => {
    const { tab, write, cookies } = openTab({ analytics: true, marketing: true });
    watchConsentFromOtherTabs();
    write({ analytics: false, marketing: false });
    const pageshow = (persisted: boolean) => tab.dispatchEvent(Object.assign(new Event("pageshow"), { persisted }));
    pageshow(false);
    expect(tab.gtag).not.toHaveBeenCalled();
    pageshow(true);
    expect(tab.fbq).toHaveBeenLastCalledWith("consent", "revoke");
    expect(cookies()).toEqual([]);
  });

  it("liga as duas rotinas antes de montar o site", () => {
    const main = readSource("client/src/main.tsx");
    const mount = main.indexOf("createRoot(");
    for (const call of ["\nrestoreConsent();", "\nwatchConsentFromOtherTabs();"]) {
      expect(main.indexOf(call)).toBeGreaterThan(-1);
      expect(main.indexOf(call)).toBeLessThan(mount);
    }
  });
});

describe("mensuração pública com privacidade", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it("configura Consent Mode negado antes de qualquer tag e não habilita Conversões Otimizadas", () => {
    const html = readSource("client/index.html");
    const consentDefault = html.indexOf("gtag('consent', 'default'");
    const gaConfig = html.indexOf("gtag('config', 'G-PJHFGVQPS6'");

    expect(consentDefault).toBeGreaterThan(-1);
    expect(consentDefault).toBeLessThan(gaConfig);
    expect(html).toContain("ad_storage: 'denied'");
    expect(html).toContain("ad_user_data: 'denied'");
    expect(html).toContain("ad_personalization: 'denied'");
    expect(html).toContain("analytics_storage: 'denied'");
    expect(html).not.toContain("allow_enhanced_conversions");
    expect(html).not.toContain("fbevents.js");
  });

  it("carrega Meta e GTM somente após o consentimento aplicável", () => {
    const app = readSource("client/src/App.tsx");
    const gtm = readSource("client/src/components/GoogleTagManager.tsx");

    expect(app).toContain("<MetaPixel />");
    expect(gtm).toContain("readConsent()");
    expect(gtm).toContain("consent_analytics: consent.analytics");
    expect(gtm).toContain("consent_marketing: consent.marketing");
  });

  it("não envia email ou telefone do formulário para mensuração", () => {
    const analytics = readSource("client/src/lib/analytics.ts");
    const tracking = readSource("client/src/lib/tracking.ts");
    const quickForm = readSource("client/src/components/QuickContactForm.tsx");
    const contactForm = readSource("client/src/pages/Contato.tsx");

    expect(analytics).not.toContain("user_data");
    expect(analytics).not.toContain("setUserDataForOptimizedConversions");
    expect(analytics).toContain("export function fireFormConversionEvents(): void");
    expect(quickForm).toContain("fireFormConversionEvents();");
    expect(contactForm).toContain("fireFormConversionEvents();");
    expect(tracking).toContain("hasAnalyticsConsent");
    expect(tracking).toContain("hasMarketingConsent");
  });

  it("aplica a preferência escolhida imediatamente e permite sua revogação", async () => {
    const banner = readSource("client/src/components/CookieBanner.tsx");
    const privacyPolicy = readSource("client/src/pages/PrivacyPolicy.tsx");
    const stored = new Map<string, string>();
    const gtag = vi.fn();
    const dispatchEvent = vi.fn();

    (globalThis as typeof globalThis & { window: Window }).window = {
      gtag,
      localStorage: {
        getItem: (key: string) => stored.get(key) ?? null,
        setItem: (key: string, value: string) => stored.set(key, value),
      },
      dispatchEvent,
    } as unknown as Window;

    const consent = await import("@/lib/consent");
    consent.saveConsent({ analytics: true, marketing: false });

    expect(consent.readConsent()).toEqual({ analytics: true, marketing: false });
    expect(gtag).toHaveBeenCalledWith("consent", "update", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });

    consent.saveConsent({ analytics: false, marketing: false });
    expect(consent.readConsent()).toEqual({ analytics: false, marketing: false });
    expect(banner).toContain("open_cookie_preferences");
    expect(privacyPolicy).toContain("Gerenciar preferências de cookies");
  });

  it("nunca envia o motivo da consulta ao Google Analytics", async () => {
    const gtag = vi.fn();
    const consent = JSON.stringify({ version: "2.0", analytics: true, marketing: true, timestamp: Date.now() });
    (globalThis as any).window = {
      gtag,
      dataLayer: [],
      location: { pathname: "/" },
      localStorage: { getItem: (key: string) => (key === "lgpd_consent" ? consent : null) },
    };

    const { trackLeadGenerated } = await import("@/lib/analytics");
    // Simula uma chamada antiga que ainda passasse dados do formulário.
    (trackLeadGenerated as (data: Record<string, string>) => void)({
      name: "Paciente Teste",
      phone: "(11) 99999-0000",
      reason: "teste123",
      location: "Campinas",
    });

    const sent = JSON.stringify(gtag.mock.calls);
    expect(sent).toContain("generate_lead");
    expect(sent).not.toContain("teste123");
    expect(sent).not.toContain("Paciente Teste");
    expect(sent).not.toContain("99999");
    delete (globalThis as any).window;
  });

  it("remove a mensagem do WhatsApp dos links enviados pelo rastreamento global", async () => {
    const { sanitizeLinkUrl } = await import("@/lib/tracking");
    expect(sanitizeLinkUrl("https://wa.me/5511981124455?text=Ol%C3%A1%2C%20sou%20Jo%C3%A3o")).toBe("https://wa.me/5511981124455");
    expect(sanitizeLinkUrl("https://www.doctoralia.com.br/x#agenda")).toBe("https://www.doctoralia.com.br/x");
    expect(sanitizeLinkUrl("tel:+551933014300")).toBe("tel:+551933014300");
    expect(readSource("client/src/lib/tracking.ts")).toContain("link_url: sanitizeLinkUrl(target.href)");
  });
});
