import { afterEach, describe, expect, it, vi } from "vitest";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Router } from "wouter";
import SobreDrFelipe from "@/pages/SobreDrFelipe";
import { ProfilePageSchema } from "@/components/SchemaMarkup";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  getCanonicalUrl,
  getRequestHostname,
  getSeoRedirectTarget,
  getSpaResponseStatus,
  injectCanonicalMetadata,
} from "./_core/seo";
import { BLOG_SLUGS, isIndexableSitePath, PUBLIC_STATIC_PATHS } from "../shared/siteRoutes";
import { getBreadcrumbItems, getPageMetadata, getSocialPreviewData } from "../shared/pageMetadata";

vi.mock("react", async importOriginal => {
  const react = await importOriginal<typeof React>();
  return { ...react, useEffect: vi.fn(react.useEffect) };
});

describe("Página Sobre", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it("liga Agendar Consulta à seção com as opções de agendamento", () => {
    vi.stubGlobal("React", React);
    const html = renderToStaticMarkup(
      React.createElement(Router, { ssrPath: "/sobre" }, React.createElement(SobreDrFelipe))
    );
    expect(html).toMatch(/<a [^>]*href="#agendamento"[^>]*>.*?Agendar Consulta<\/a>/);
    expect(html.match(/id="agendamento"/g)).toHaveLength(1);
    const section = html.match(/<section [^>]*id="agendamento"[^>]*>(.*?)<\/section>/s)?.[1];
    expect(section).toContain("Agendar pelo Doctoralia");
    expect(section).toContain("WhatsApp");
  });

  it.each([true, false])("remove o JSON-LD ao sair da página (pré-renderizado: %s)", prerendered => {
    const script = { id: "schema-profile-page", textContent: "{}", setAttribute: vi.fn(), remove: vi.fn() };
    let mounted = prerendered;
    const appendChild = vi.fn(() => { mounted = true; });
    vi.stubGlobal("document", {
      getElementById: (id: string) => mounted && id === script.id ? script : null,
      createElement: () => script,
      head: { appendChild },
    });
    renderToStaticMarkup(React.createElement(ProfilePageSchema));
    const cleanup = vi.mocked(React.useEffect).mock.calls[0][0]();
    expect(JSON.parse(script.textContent).url).toBe("https://felipebulhoes.com/sobre");
    expect(appendChild).toHaveBeenCalledTimes(prerendered ? 0 : 1);
    cleanup?.();
    expect(script.remove).toHaveBeenCalledOnce();
  });
});

describe("SEO URL consolidation", () => {
  it("redirects the malformed /$ URL to the homepage", () => {
    expect(getSeoRedirectTarget("felipebulhoes.com", "/$")).toBe("/");
  });

  it("redirects the obsolete SearchAction placeholder to the clean blog URL", () => {
    expect(
      getSeoRedirectTarget(
        "felipebulhoes.com",
        "/blog?q=%7Bsearch_term_string%7D"
      )
    ).toBe("/blog");
  });

  it("redirects a trailing slash only when the normalized route exists", () => {
    expect(getSeoRedirectTarget("felipebulhoes.com", "/sobre/")).toBe("/sobre");
    expect(getSeoRedirectTarget("felipebulhoes.com", "/rota-inexistente/")).toBeNull();
  });

  it.each([
    "www.felipebulhoes.com",
    "felipebulhoes.com.br",
    "www.felipebulhoes.com.br",
    "drfelipebulhoesurologia.com.br",
    "www.drfelipebulhoesurologia.com.br",
    "bulhoesurohealth.com",
    "www.bulhoesurohealth.com",
  ])("consolidates %s on the canonical domain in one hop", host => {
    expect(getSeoRedirectTarget(host, "/sobre?utm_source=test")).toBe(
      "https://felipebulhoes.com/sobre?utm_source=test"
    );
  });

  it("sends an old address on an alternate host straight to its final page", () => {
    const pageRedirects = { "/local/clinovi-moema": "/local/cult-med-vila-olimpia" };

    expect(getSeoRedirectTarget("www.felipebulhoes.com", "/local/clinovi-moema", pageRedirects)).toBe(
      "https://felipebulhoes.com/local/cult-med-vila-olimpia"
    );
    expect(getSeoRedirectTarget("felipebulhoes.com.br", "/local/clinovi-moema/", pageRedirects)).toBe(
      "https://felipebulhoes.com/local/cult-med-vila-olimpia"
    );
    expect(getSeoRedirectTarget("felipebulhoes.com", "/local/clinovi-moema", pageRedirects)).toBeNull();
    expect(getSeoRedirectTarget("www.felipebulhoes.com", "/sobre", pageRedirects)).toBe(
      "https://felipebulhoes.com/sobre"
    );
  });

  it("lists every sitemap page in llms.txt", () => {
    const read = (file: string) => readFileSync(resolve(import.meta.dirname, "../client/public", file), "utf8");
    const llms = read("llms.txt");
    const missing = Array.from(read("sitemap.xml").matchAll(/<loc>(.*?)<\/loc>/g), match => match[1])
      .filter(url => url.replace(/\/$/, "") !== "https://felipebulhoes.com")
      .filter(url => !llms.includes(`(${url})`));

    expect(missing).toEqual([]);
  });

  it("does not redirect valid canonical-host requests", () => {
    expect(getSeoRedirectTarget("felipebulhoes.com", "/sobre")).toBeNull();
    expect(getSeoRedirectTarget("localhost:3000", "/sobre")).toBeNull();
  });

  it("prefers the original hostname forwarded by the deployment proxy", () => {
    expect(
      getRequestHostname(
        {
          host: "internal-service.run.app",
          "x-forwarded-host": "felipebulhoes.com.br, internal-proxy",
        },
        "internal-service.run.app"
      )
    ).toBe("felipebulhoes.com.br");
  });

  it("falls back to the direct host when proxy headers are absent", () => {
    expect(getRequestHostname({ host: "felipebulhoes.com:443" })).toBe(
      "felipebulhoes.com"
    );
  });

  it("builds clean route-specific canonicals without query strings", () => {
    expect(getCanonicalUrl("/")).toBe("https://felipebulhoes.com/");
    expect(getCanonicalUrl("/educativo/vasectomia/?utm_source=test")).toBe(
      "https://felipebulhoes.com/educativo/vasectomia"
    );
  });

  it("replaces duplicate metadata with one route-specific canonical", () => {
    const html = `<!doctype html><html><head>
      <title>Old title</title>
      <meta name="description" content="old description" />
      <link rel="canonical" href="https://example.com/old" />
      <link rel="canonical" href="https://example.com/duplicate" />
      <meta property="og:url" content="https://example.com/old" />
      <meta property="og:title" content="old title" />
      <meta property="og:image" content="https://example.com/old.png" />
      <meta name="twitter:title" content="old title" />
    </head><body></body></html>`;
    const result = injectCanonicalMetadata(html, "/sobre?utm_source=test");

    expect(result.match(/rel="canonical"/g)).toHaveLength(1);
    expect(result.match(/property="og:url"/g)).toHaveLength(1);
    expect(result.match(/property="og:title"/g)).toHaveLength(1);
    expect(result.match(/property="og:image"/g)).toHaveLength(1);
    expect(result.match(/name="twitter:title"/g)).toHaveLength(1);
    expect(result).toContain(
      '<link rel="canonical" href="https://felipebulhoes.com/sobre" />'
    );
    expect(result).toContain(
      '<meta property="og:url" content="https://felipebulhoes.com/sobre" />'
    );
    expect(result).toContain('<meta name="robots" content="index, follow" />');
    expect(result).toContain('<meta property="og:type" content="website" />');
    expect(result).toContain('<meta property="og:locale" content="pt_BR" />');
    expect(result).toContain('<meta name="twitter:card" content="summary_large_image" />');
    expect(result).toContain("Sobre o Dr. Felipe de Bulhões");
  });

  it("emits campaign-specific social images before the client application loads", () => {
    const html = "<!doctype html><html><head></head><body></body></html>";
    const result = injectCanonicalMetadata(html, "/vasectomia-sem-bisturi");

    expect(result).toContain("og-banner-vasectomia-marrom-neutro");
    expect(result).toContain("Vasectomia sem bisturi (sem corte) em SP e Campinas");
    expect(result).toContain('<meta property="og:type" content="website" />');
  });

  it("uses article Open Graph type for published blog URLs", () => {
    const html = "<!doctype html><html><head></head><body></body></html>";
    const result = injectCanonicalMetadata(html, "/blog/quando-procurar-urologista");

    expect(result).toContain('<meta property="og:type" content="article" />');
    expect(result).toContain("10 sinais de que você deve procurar um urologista");
  });

  it("derives the internal social preview from the same public metadata catalog", () => {
    expect(getSocialPreviewData("/vasectomia-sem-bisturi?utm_source=preview")).toMatchObject({
      pathname: "/vasectomia-sem-bisturi",
      canonicalUrl: "https://felipebulhoes.com/vasectomia-sem-bisturi",
      metadata: {
        type: "website",
        title: "Vasectomia sem bisturi (sem corte) em SP e Campinas",
      },
    });
    expect(getSocialPreviewData("/blog/quando-procurar-urologista")?.metadata.type).toBe("article");
  });

  it("does not offer social previews for internal, prototype, redirect or unknown paths", () => {
    expect(getSocialPreviewData("/admin/social-preview")).toBeNull();
    expect(getSocialPreviewData("/prototipo-jornada-paciente")).toBeNull();
    expect(getSocialPreviewData("/agendar/doctoralia")).toBeNull();
    expect(getSocialPreviewData("/rota-inexistente")).toBeNull();
  });

  it("derives a useful breadcrumb trail for blog, location and educational pages", () => {
    expect(getBreadcrumbItems("/blog/quando-procurar-urologista")).toEqual([
      { name: "Início", url: "/" },
      { name: "Blog", url: "/blog" },
      { name: "10 sinais de que você deve procurar um urologista", url: "/blog/quando-procurar-urologista" },
    ]);
    expect(getBreadcrumbItems("/local/cult-med-vila-olimpia")).toEqual([
      { name: "Início", url: "/" },
      { name: "Consultórios", url: "/consultorios" },
      { name: "CULT Clinic Vila Olímpia", url: "/local/cult-med-vila-olimpia" },
    ]);
    expect(getBreadcrumbItems("/educativo/vasectomia")).toEqual([
      { name: "Início", url: "/" },
      { name: "Vasectomia", url: "/educativo/vasectomia" },
    ]);
    expect(getBreadcrumbItems("/admin/leads")).toEqual([]);
  });

  it("provides non-empty social metadata for every canonical sitemap URL", () => {
    const sitemap = readFileSync(
      resolve(import.meta.dirname, "../client/public/sitemap.xml"),
      "utf8"
    );
    const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);

    for (const url of urls) {
      const metadata = getPageMetadata(new URL(url).pathname);
      expect(metadata.title, url).not.toHaveLength(0);
      expect(metadata.description, url).not.toHaveLength(0);
      expect(metadata.image, url).toMatch(/^https:\/\//);
      expect(metadata.imageAlt, url).not.toHaveLength(0);
    }
  });

  it("returns a real 404 policy and noindex metadata for unknown URLs", () => {
    const html = `<!doctype html><html><head>
      <meta name="robots" content="index, follow" />
      <link rel="canonical" href="https://felipebulhoes.com/" />
      <meta property="og:url" content="https://felipebulhoes.com/" />
    </head><body></body></html>`;
    const result = injectCanonicalMetadata(html, "/rota-inexistente");

    expect(getSpaResponseStatus("/rota-inexistente")).toBe(404);
    expect(getSpaResponseStatus("/blog/artigo-inexistente")).toBe(404);
    expect(result).toContain(
      '<meta name="robots" content="noindex, nofollow, noarchive, nosnippet" />'
    );
    expect(result).toContain("<title>Página não encontrada | Dr. Felipe de Bulhões</title>");
    expect(result).not.toContain('rel="canonical"');
    expect(result).not.toContain('property="og:url"');
  });

  it("keeps valid public, blog and intentional noindex routes available", () => {
    expect(getSpaResponseStatus("/sobre")).toBe(200);
    expect(getSpaResponseStatus("/blog/quando-procurar-urologista")).toBe(200);
    expect(getSpaResponseStatus("/prototipo-jornada-paciente")).toBe(200);
    expect(getSpaResponseStatus("/admin/leads")).toBe(200);
    expect(getSpaResponseStatus("/admin/social-preview")).toBe(200);
    expect(getSpaResponseStatus("/preview-paleta")).toBe(200);
    expect(getSpaResponseStatus("/preview-quiet-luxury")).toBe(200);
    expect(isIndexableSitePath("/prototipo-jornada-paciente")).toBe(false);
    expect(isIndexableSitePath("/admin/leads")).toBe(false);
    expect(isIndexableSitePath("/admin/social-preview")).toBe(false);
    expect(isIndexableSitePath("/preview-paleta")).toBe(false);
    expect(isIndexableSitePath("/preview-quiet-luxury")).toBe(false);
  });

  it("keeps every sitemap URL canonical and indexable", () => {
    const sitemap = readFileSync(
      resolve(import.meta.dirname, "../client/public/sitemap.xml"),
      "utf8"
    );
    const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);

    expect(urls.length).toBeGreaterThan(0);
    for (const url of urls) {
      const pathname = new URL(url).pathname;
      expect(getSpaResponseStatus(pathname), pathname).toBe(200);
      expect(isIndexableSitePath(pathname), pathname).toBe(true);
      expect(getCanonicalUrl(pathname), pathname).toBe(url.replace(/\/$/, pathname === "/" ? "/" : ""));
    }
  });

  it("lists every indexable route in the sitemap", () => {
    const sitemap = readFileSync(
      resolve(import.meta.dirname, "../client/public/sitemap.xml"),
      "utf8"
    );
    const paths = new Set(
      [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => new URL(match[1]).pathname)
    );

    for (const path of [...PUBLIC_STATIC_PATHS, ...BLOG_SLUGS.map(slug => `/blog/${slug}`)]) {
      expect(paths.has(path), path).toBe(true);
    }
  });

  it("wires all 8 specialty cards and campaign landing pages to indexable routes with dedicated metadata", () => {
    const landingPaths = [
      "/saude-da-prostata",
      "/litotripsia-calculo-renal",
      "/cirurgia-robotica-urologia",
      "/andrologia-performance-masculina",
      "/avaliacao-urodinamica",
      "/vasectomia-sem-bisturi",
      "/uro-oncologia",
      "/preenchimento-peniano",
      "/estetica-intima-masculina",
    ];

    for (const path of landingPaths) {
      expect(getSpaResponseStatus(path), path).toBe(200);
      expect(isIndexableSitePath(path), path).toBe(true);
      const meta = getPageMetadata(path);
      expect(meta.title, path).not.toBe("Dr. Felipe de Bulhões | Urologista em São Paulo e Campinas");
      expect(getBreadcrumbItems(path), path).toHaveLength(2);
    }

    const specialtiesSource = readFileSync(
      resolve(import.meta.dirname, "../client/src/components/SpecialtiesSection.tsx"),
      "utf8"
    );
    const hrefMatches = [...specialtiesSource.matchAll(/href:\s*"([^"]+)"/g)].map(m => m[1]);
    expect(hrefMatches).toEqual([
      "/estetica-intima-masculina",
      "/preenchimento-peniano",
      "/andrologia-performance-masculina",
      "/litotripsia-calculo-renal",
      "/saude-da-prostata",
      "/vasectomia-sem-bisturi",
      "/cirurgia-robotica-urologia",
      "/uro-oncologia",
      "/avaliacao-urodinamica",
    ]);
  });
});

describe("Tamanho de título e descrição nas páginas indexáveis", () => {
  const indexablePaths = [
    ...PUBLIC_STATIC_PATHS.filter(path => isIndexableSitePath(path)),
    ...BLOG_SLUGS.map(slug => `/blog/${slug}`),
  ];

  it.each(indexablePaths)("%s cabe no limite da busca", path => {
    const { title, description } = getPageMetadata(path);
    expect(title.length).toBeLessThanOrEqual(65);
    expect(description.length).toBeLessThanOrEqual(160);
  });
});
