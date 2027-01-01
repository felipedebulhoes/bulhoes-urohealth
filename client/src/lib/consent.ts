export const CONSENT_STORAGE_KEY = "lgpd_consent";
export const CONSENT_VERSION = "2.0";

export interface ConsentPreferences {
  analytics: boolean;
  marketing: boolean;
}

interface StoredConsent extends ConsentPreferences {
  version: string;
  timestamp: number;
}

const defaultConsent: ConsentPreferences = { analytics: false, marketing: false };
const marketingStorageKeys = [
  "fb_ads_attribution",
  "ads_gclid",
  "ads_gbraid",
  "ads_wbraid",
  "ads_utm_source",
  "ads_utm_medium",
  "ads_utm_campaign",
  "ads_utm_term",
  "ads_utm_content",
];

// Cookies que o Google e a Meta gravam. Negar o consentimento impede novos, mas não apaga os antigos.
const analyticsCookies = /^(_ga($|_)|_gid$|_gat($|_)|_dc_gtm_)/;
const marketingCookies = /^(_gcl_|_gac_|_fbp$|_fbc$)/;

function getWindow(): Window | null {
  return typeof window === "undefined" ? null : window;
}

function clearMarketingStorage(browser: Window) {
  for (const key of marketingStorageKeys) {
    try {
      browser.localStorage.removeItem(key);
    } catch {
      // Armazenamento local pode estar indisponível no modo privado.
    }
    if (typeof document !== "undefined") {
      document.cookie = `${key}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; SameSite=Lax`;
    }
  }
}

/** O cookie só sai com o mesmo domínio em que foi gravado, então tenta o endereço e cada domínio acima dele. */
function expireCookies(pattern: RegExp) {
  if (typeof document === "undefined" || !document.cookie) return;
  const labels = window.location.hostname.split(".");
  const domains = ["", ...labels.slice(0, -1).map((_, index) => `; domain=${labels.slice(index).join(".")}`)];
  for (const entry of document.cookie.split(";")) {
    const name = entry.split("=")[0].trim();
    if (!pattern.test(name)) continue;
    for (const domain of domains) {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain}`;
    }
  }
}

function clearDeniedStorage(browser: Window, preferences: ConsentPreferences) {
  if (!preferences.analytics) expireCookies(analyticsCookies);
  if (!preferences.marketing) {
    clearMarketingStorage(browser);
    expireCookies(marketingCookies);
  }
}

function applyGoogleConsent(preferences: ConsentPreferences) {
  const browser = getWindow() as (Window & { gtag?: (...args: unknown[]) => void }) | null;
  if (!browser?.gtag) return;

  browser.gtag("consent", "update", {
    analytics_storage: preferences.analytics ? "granted" : "denied",
    ad_storage: preferences.marketing ? "granted" : "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
}

function applyMetaConsent(preferences: ConsentPreferences) {
  const browser = getWindow() as (Window & { fbq?: (...args: unknown[]) => void }) | null;
  if (!browser?.fbq) return;
  browser.fbq("consent", preferences.marketing ? "grant" : "revoke");
}

export function readConsent(): ConsentPreferences {
  const browser = getWindow();
  if (!browser) return defaultConsent;

  try {
    const raw = browser.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return defaultConsent;
    const stored = JSON.parse(raw) as Partial<StoredConsent>;
    if (stored.version !== CONSENT_VERSION) return defaultConsent;
    return {
      analytics: stored.analytics === true,
      marketing: stored.marketing === true,
    };
  } catch {
    return defaultConsent;
  }
}

export function restoreConsent() {
  const browser = getWindow() as (Window & { __initialGoogleConsent?: ConsentPreferences }) | null;
  if (!browser) return;

  // O HTML já enfileirou o estado inicial. Reconciliar uma mudança sem duplicar o update.
  const initial = browser.__initialGoogleConsent ?? defaultConsent;
  const preferences = readConsent();
  if (initial.analytics !== preferences.analytics || initial.marketing !== preferences.marketing) {
    applyGoogleConsent(preferences);
  }
  applyMetaConsent(preferences);
  clearDeniedStorage(browser, preferences);
}

/** Aplica nesta página a escolha feita em outra aba, ou enquanto ela estava guardada pelo "voltar" do navegador. */
export function watchConsentFromOtherTabs() {
  const browser = getWindow();
  if (!browser) return;
  const sync = () => {
    const preferences = readConsent();
    applyGoogleConsent(preferences);
    applyMetaConsent(preferences);
    clearDeniedStorage(browser, preferences);
    // O aviso faz o MetaPixel contar uma visita. Aceitar em uma aba não conta visita nas outras.
    if (!preferences.marketing) browser.dispatchEvent(new Event("cookie_consent_updated"));
  };
  browser.addEventListener("storage", event => {
    // key nulo: o armazenamento inteiro foi apagado.
    if (event.key === CONSENT_STORAGE_KEY || event.key === null) sync();
  });
  browser.addEventListener("pageshow", event => {
    if (event.persisted) sync();
  });
}

export function hasAnalyticsConsent() {
  return readConsent().analytics;
}

export function hasMarketingConsent() {
  return readConsent().marketing;
}

export function saveConsent(preferences: ConsentPreferences) {
  const browser = getWindow();
  if (!browser) return;

  const normalized: ConsentPreferences = {
    analytics: preferences.analytics === true,
    marketing: preferences.marketing === true,
  };
  const stored: StoredConsent = {
    ...normalized,
    version: CONSENT_VERSION,
    timestamp: Date.now(),
  };

  try {
    browser.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(stored));
  } catch {
    // Sem persistência local, a preferência continua válida na página atual.
  }

  applyGoogleConsent(normalized);
  applyMetaConsent(normalized);
  clearDeniedStorage(browser, normalized);
  browser.dispatchEvent(new Event("cookie_consent_updated"));
}
