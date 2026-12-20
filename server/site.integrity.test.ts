import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { resolve } from "node:path";

const projectRoot = resolve(import.meta.dirname, "..");

function collectTsxFiles(directory: string): string[] {
  return readdirSync(directory).flatMap(entry => {
    const path = resolve(directory, entry);
    return statSync(path).isDirectory()
      ? collectTsxFiles(path)
      : path.endsWith(".tsx")
        ? [path]
        : [];
  });
}

describe("Integridade das páginas públicas", () => {
  it("minimiza o Meta Pixel em saúde e bloqueia prévias, rotas clínicas e eventos de conversão", () => {
    const html = readFileSync(resolve(projectRoot, "client/index.html"), "utf8");
    const analytics = readFileSync(resolve(projectRoot, "client/src/lib/analytics.ts"), "utf8");
    const pixel = readFileSync(resolve(projectRoot, "client/src/components/MetaPixel.tsx"), "utf8");

    expect(html).not.toContain("fbevents.js");
    expect(pixel).toContain('"felipebulhoes.com": true');
    expect(pixel).toContain("institutionalPaths");
    expect(pixel).toContain('"/agendamento": true');
    expect(pixel).toContain("if (!isInstitutionalPage()) return");
    expect(pixel).toContain("hasMarketingConsent()");
    // Navegação interna: só este código conta PageView, nunca o automático do fbevents.js.
    expect(pixel).toContain("fbq.disablePushState = true");
    expect(pixel).toContain('fbq("set", "autoConfig", false, PIXEL_ID)');
    expect(pixel).toContain("[location]");
    // Clique de WhatsApp: só em página institucional, com consentimento, nome neutro e sem parâmetros.
    const whatsappClick = pixel.slice(pixel.indexOf("function onWhatsAppClick"), pixel.indexOf("export default function MetaPixel"));
    expect(whatsappClick).toContain("if (!hasMarketingConsent()) return");
    // O Pixel só dispara em página institucional; nas outras, quem avisa é o servidor, sem a página.
    expect(whatsappClick).toMatch(/if \(isInstitutionalPage\(\)\) \{\s*getPixelWindow\(\)\.fbq\?\.\("trackCustom", WHATSAPP_CLICK_EVENT\);\s*return;/);
    expect(whatsappClick).toContain('postToServer("whatsapp")');
    expect(pixel).toContain('WHATSAPP_CLICK_EVENT = "Contato Via Whatsapp"');
    expect(pixel.match(/trackCustom/g)).toHaveLength(1);
    // Um "revoke" antes do init trava a fila do fbevents.js: o pixel nunca envia nada.
    expect(pixel.indexOf('fbq("consent", "grant")')).toBeGreaterThan(-1);
    expect(pixel.indexOf('fbq("consent", "grant")')).toBeLessThan(pixel.indexOf('fbq("init", PIXEL_ID)'));
    expect(pixel.slice(0, pixel.indexOf('fbq("init", PIXEL_ID)'))).not.toContain('"revoke"');
    expect(pixel).not.toContain("manus.computer\": true");
    expect(html).not.toContain("facebook.com/tr?id=");
    expect(analytics).not.toContain("trackMetaLead");
    expect(analytics).not.toContain("trackMetaSchedule");
    expect(analytics).not.toContain("content_name");
    expect(analytics).not.toContain("window.fbq");
  });

  it("oferece um CTA rastreado para a agenda da Doctoralia sem iframe incorporado", () => {
    const page = readFileSync(resolve(projectRoot, "client/src/pages/Agendamento.tsx"), "utf8");

    expect(page).toContain('href="https://www.doctoralia.com.br/felipe-de-bulhoes-ojeda-2/urologista/campinas?utm_source=site&utm_medium=agendamento&utm_campaign=agendamento_page"');
    expect(page).toContain('target="_blank"');
    expect(page).toContain('rel="noopener noreferrer"');
    expect(page).toContain('trackDoctoraliaClick("agendamento_page")');
    expect(page).not.toContain("data-zlw-type");
  });

  it("não expõe links internos para páginas intermediárias de redirecionamento", () => {
    const files = collectTsxFiles(resolve(projectRoot, "client/src"));
    const linkedSources = files.filter(file => !file.endsWith("App.tsx") && !file.endsWith("AgendarDoctoralia.tsx") && !file.endsWith("AgendarWhatsApp.tsx"));

    for (const file of linkedSources) {
      const source = readFileSync(file, "utf8");
      expect(source).not.toContain('href="/agendar/doctoralia"');
      expect(source).not.toContain('href="/agendar/whatsapp"');
    }
  });

  it("permite rastrear páginas ausentes para que o servidor confirme o status 404", () => {
    const robots = readFileSync(resolve(projectRoot, "client/public/robots.txt"), "utf8");

    expect(robots).not.toContain("Disallow: /404");
    expect(robots).toContain("Sitemap: https://felipebulhoes.com/sitemap.xml");
  });

  it("oferece página 404 personalizada com busca local e rotas úteis", () => {
    const page = readFileSync(resolve(projectRoot, "client/src/pages/NotFound.tsx"), "utf8");

    expect(page).toContain('role="search"');
    expect(page).toContain('id="not-found-search"');
    expect(page).toContain('type="search"');
    expect(page).toContain("useMemo");
    expect(page).toContain('href: "/agendamento"');
    expect(page).toContain('href: "/consultorios"');
    expect(page).toContain('href: "/contato"');
    expect(page).toContain('aria-live="polite"');
  });

  it("mostra o mapa incorporado do Google sem proxy externo e exibe os três locais ativos", () => {
    const interactiveMap = readFileSync(resolve(projectRoot, "client/src/components/InteractiveMap.tsx"), "utf8");
    const consultorios = readFileSync(resolve(projectRoot, "client/src/pages/Consultorios.tsx"), "utf8");

    expect(interactiveMap).toContain('https://www.google.com/maps?q=${mapQuery}&output=embed');
    expect(interactiveMap).toContain('title={`Mapa de ${selectedClinic.name}`}');
    expect(interactiveMap).not.toContain("forge");
    expect(interactiveMap).toContain("<ConsentMapFrame");
    expect(interactiveMap).not.toContain("<iframe");
    const locationPages = readFileSync(resolve(projectRoot, "client/src/pages/LocationPages.tsx"), "utf8");
    expect(locationPages).toContain("<ConsentMapFrame");
    expect(locationPages).not.toContain("<iframe");
    const consentFrame = readFileSync(resolve(projectRoot, "client/src/components/ConsentMapFrame.tsx"), "utf8");
    expect(consentFrame).toContain("if (consented || activated)");
    expect(consentFrame).toContain('"cookie_consent_updated"');
    expect(consultorios).toContain('Atendimento presencial em três locais');
    expect(consultorios).not.toContain('quatro locais');
    expect(consultorios).not.toContain('Atendimento presencial em 6 locais');
  });

  it("centraliza breadcrumbs visíveis e JSON-LD em um único componente", () => {
    const breadcrumbs = readFileSync(resolve(projectRoot, "client/src/components/PageBreadcrumbs.tsx"), "utf8");
    const educationalLayout = readFileSync(resolve(projectRoot, "client/src/components/EducationalLayout.tsx"), "utf8");
    const campaignLayout = readFileSync(resolve(projectRoot, "client/src/components/CampaignLayout.tsx"), "utf8");

    expect(breadcrumbs).toContain("getBreadcrumbItems");
    expect(breadcrumbs).toContain("<BreadcrumbSchema items={items} />");
    expect(breadcrumbs).toContain('aria-label="Caminho de navegação"');
    expect(educationalLayout).toContain("<PageBreadcrumbs");
    expect(campaignLayout).toContain("<PageBreadcrumbs");
  });

  it("aplica a identidade híbrida Quiet Luxury ao site público e preserva as prévias não indexáveis", () => {
    const app = readFileSync(resolve(projectRoot, "client/src/App.tsx"), "utf8");
    const home = readFileSync(resolve(projectRoot, "client/src/pages/Home.tsx"), "utf8");
    const header = readFileSync(resolve(projectRoot, "client/src/components/Header.tsx"), "utf8");
    const hero = readFileSync(resolve(projectRoot, "client/src/components/HeroSection.tsx"), "utf8");
    const campaign = readFileSync(resolve(projectRoot, "client/src/components/CampaignLayout.tsx"), "utf8");
    const educational = readFileSync(resolve(projectRoot, "client/src/components/EducationalLayout.tsx"), "utf8");
    const blog = readFileSync(resolve(projectRoot, "client/src/pages/Blog.tsx"), "utf8");
    const blogPost = readFileSync(resolve(projectRoot, "client/src/pages/BlogPost.tsx"), "utf8");
    const calculos = readFileSync(resolve(projectRoot, "client/src/pages/CalculosRenais.tsx"), "utf8");
    const varicocele = readFileSync(resolve(projectRoot, "client/src/pages/Varicocele.tsx"), "utf8");
    const cirurgiaRobotica = readFileSync(resolve(projectRoot, "client/src/pages/CirurgiaRobotica.tsx"), "utf8");
    const peyronie = readFileSync(resolve(projectRoot, "client/src/pages/DoencaPeyronie.tsx"), "utf8");
    const incontinencia = readFileSync(resolve(projectRoot, "client/src/pages/IncontinenciaUrinaria.tsx"), "utf8");
    const infertilidade = readFileSync(resolve(projectRoot, "client/src/pages/InfertilidadeMasculina.tsx"), "utf8");
    const sindromeMetabolica = readFileSync(resolve(projectRoot, "client/src/pages/SindromeMetabolica.tsx"), "utf8");
    const cta = readFileSync(resolve(projectRoot, "client/src/components/CTAButtonWithAnimation.tsx"), "utf8");
    const scheduleBanner = readFileSync(resolve(projectRoot, "client/src/components/ScheduleBanner.tsx"), "utf8");
    const mobileBar = readFileSync(resolve(projectRoot, "client/src/components/MobileBottomBar.tsx"), "utf8");
    const whatsappButton = readFileSync(resolve(projectRoot, "client/src/components/WhatsAppButton.tsx"), "utf8");
    const campaignWhatsapp = readFileSync(resolve(projectRoot, "client/src/components/WhatsAppFloatingButton.tsx"), "utf8");
    const stats = readFileSync(resolve(projectRoot, "client/src/components/StatsCounter.tsx"), "utf8");
    const specialties = readFileSync(resolve(projectRoot, "client/src/components/SpecialtiesSection.tsx"), "utf8");
    const quickContact = readFileSync(resolve(projectRoot, "client/src/components/QuickContactForm.tsx"), "utf8");
    const contact = readFileSync(resolve(projectRoot, "client/src/components/ContactSection.tsx"), "utf8");
    const contactPage = readFileSync(resolve(projectRoot, "client/src/pages/Contato.tsx"), "utf8");
    const preview = readFileSync(resolve(projectRoot, "client/src/pages/BrandPalettePreview.tsx"), "utf8");
    const quietLuxuryPreview = readFileSync(resolve(projectRoot, "client/src/pages/QuietLuxuryPreview.tsx"), "utf8");
    const styles = readFileSync(resolve(projectRoot, "client/src/index.css"), "utf8");
    const routes = readFileSync(resolve(projectRoot, "shared/siteRoutes.ts"), "utf8");
    const server = readFileSync(resolve(projectRoot, "server/production.ts"), "utf8");

    expect(app).toContain('const BrandPalettePreview = lazy(() => import("./pages/BrandPalettePreview"))');
    expect(app).toContain('path={"/preview-paleta"}');
    expect(app).toContain('const QuietLuxuryPreview = lazy(() => import("./pages/QuietLuxuryPreview"))');
    expect(app).toContain('path={"/preview-quiet-luxury"}');
    expect(app).toContain('const isPublicBrandedRoute = !isPrototypeRoute && !isInternalRoute');
    expect(app).toContain('className={isPublicBrandedRoute ? "brand-site" : undefined}');
    expect(home).toContain('data-brand-palette="espresso"');
    expect(header).toContain("const usesSolidSurface = true");
    expect(home).toContain("brand-preview-ribbon");
    expect(preview).toContain("return <Home isBrandPalettePreview />");
    expect(quietLuxuryPreview).toContain("return <Home isQuietLuxuryPreview />");
    expect(preview).not.toContain("fonts.googleapis.com");
    expect(styles).toContain(".brand-site");
    expect(styles).toContain(".quiet-luxury-preview");
    expect(styles).toContain("--quiet-ivory: #F7F3ED");
    expect(styles).toContain("--quiet-bronze: #A88B6B");
    expect(styles).toContain("--espresso-deep: #2E2520");
    expect(styles).toContain("--espresso-taupe: #A08E7E");
    expect(styles).toContain("--espresso-off-white: #F7F5F2");
    expect(styles).toContain("--hybrid-ink: #2E2520");
    expect(styles).toContain("--hybrid-walnut: #4A3A30");
    expect(styles).toContain("--hybrid-bronze: #8D7B6B");
    expect(styles).toContain("--hybrid-surface: #F7F5F2");
    expect(styles).toContain(".dark .brand-site");
    expect(styles).toContain("--hybrid-surface-alt: #332A25");
    expect(styles).toContain(".dark .brand-site .blog-editorial-card > a > div");
    expect(styles).toContain("Tipografia: a fonte autoral permanece");
    expect(styles).toContain("text-transform: none !important");
    expect(styles).toContain(".editorial-cover-overlay");
    expect(styles).toContain(".educational-image-frame");
    expect(styles).toContain(".educational-inline-image");
    expect(styles).toContain(".schedule-cta--primary");
    expect(styles).toContain(".schedule-banner-cta");
    expect(styles).toContain("section:not(#inicio):not(.brand-dark-surface)");
    expect(styles).toContain(".brand-dark-surface-panel");
    expect(styles).toContain(".brand-campaign-content > section:nth-child(odd)");
    expect(styles).toContain(".brand-site main [class*=\"bg-blue-\"]");
    expect(styles).toContain("@media (max-width: 380px)");
    expect(styles).toContain(".mobile-form-section .mobile-compact-form");
    expect(styles).toContain(".blog-editorial-accent");
    expect(styles).not.toContain('.brand-site h1');
    expect(styles).toContain("linear-gradient(90deg, rgb(46 37 32 / 0.96)");
    expect(styles).toContain(".brand-site .brand-espresso-hero h1");
    expect(styles).toContain("main > *:not(#inicio):nth-child(odd) section:not(#inicio)");
    expect(styles).toContain("#especialidades > .absolute.bg-\\[\\#1C3D5A\\]");
    expect(styles).toContain("#educativo .card-hover");
    expect(styles).toContain("background: var(--hybrid-card) !important");
    expect(styles).toContain("transform: translateY(-3px)");
    expect(styles).toContain(".brand-espresso-primary-cta:active");
    expect(styles).toContain("scale(0.98)");
    expect(styles).toContain("prefers-reduced-motion: reduce");
    expect(styles).toContain("@media (min-width: 641px)");
    expect(styles).toContain(".brand-preview-ribbon { top: 7rem; }");
    expect(styles).toContain("#especialidades .specialty-card-hover:focus-within");
    expect(styles).toContain('header img[alt="Dr. Felipe de Bulhões - Urologista"]');
    expect(styles).toContain(".splash-logo");
    expect(styles).toContain(".route-fallback");
    expect(styles).toContain("routeLoadingOrbit");
    expect(header).toContain('className="brand-espresso-primary-cta');
    expect(hero).toContain("brand-espresso-secondary-cta");
    expect(campaign).toContain("brand-campaign-header");
    expect(educational).toContain("brand-campaign-header");
    expect(blog).toContain("blog-editorial-card");
    expect(blog).toContain("blog-editorial-header");
    expect(blog).toContain("blog-editorial-accent");
    expect(blog).toContain("editorial-cover-image");
    expect(blogPost).toContain("blog-editorial-header");
    expect(blogPost).toContain("editorial-cover-frame");
    expect(blogPost).toContain("editorial-cover-overlay");
    expect(calculos).toContain("educational-image-frame");
    expect(calculos).toContain("educational-inline-image");
    expect(varicocele).toContain("educational-inline-image");
    expect(cirurgiaRobotica).toContain("educational-image-frame");
    expect(peyronie).toContain("educational-image-frame");
    expect(incontinencia).toContain("educational-image-frame");
    expect(infertilidade).toContain("educational-image-frame");
    expect(sindromeMetabolica).toContain("educational-inline-image");
    expect(cta).toContain("schedule-cta--${variant}");
    expect(cta).toContain("tabIndex={disabled || isLoading ? -1 : undefined}");
    expect(scheduleBanner).toContain("prefers-reduced-motion: reduce");
    expect(scheduleBanner).toContain('aria-label="Fechar lembrete de agendamento"');
    expect(mobileBar).toContain("mobile-contact-action--schedule");
    expect(whatsappButton).toContain("#147A3F");
    expect(campaignWhatsapp).toContain("useReducedMotion");
    expect(stats).toContain("brand-dark-surface");
    expect(specialties).toContain("brand-dark-surface");
    expect(quickContact).toContain("brand-dark-surface-panel");
    expect(contact).toContain("brand-dark-surface");
    expect(campaign).toContain("brand-campaign-page");
    expect(campaign).toContain("brand-campaign-content");
    expect(campaign).toContain("brand-campaign-final-cta");
    expect(campaign).toContain("prefers-reduced-motion: reduce");
    expect(quickContact).toContain("mobile-compact-form");
    expect(contactPage).toContain("mobile-compact-form");
    expect(contactPage).toContain('htmlFor="contact-phone"');
    expect(styles).toContain("@media (max-width: 640px)");
    expect(styles).toContain("background-image: linear-gradient(180deg");
    expect(routes).toContain('"/preview-paleta"');
    expect(routes).toContain('"/preview-quiet-luxury"');
    expect(server).toContain("isIndexableSitePath(requestPath)");
  });

  it("mantém banners sociais em marrom/neutro e loader inicial antes do React", () => {
    const html = readFileSync(resolve(projectRoot, "client/index.html"), "utf8");
    const metadata = readFileSync(resolve(projectRoot, "shared/pageMetadata.ts"), "utf8");
    const app = readFileSync(resolve(projectRoot, "client/src/App.tsx"), "utf8");

    expect(html).toContain("og-banner-homepage-marrom-neutro");
    expect(html).toContain("initial-page-loader");
    expect(html).toContain("#2E2520");
    expect(metadata).toContain("og-banner-vasectomia-marrom-neutro");
    expect(metadata).toContain("og-banner-andrologia-marrom-neutro");
    expect(metadata).toContain("og-banner-estetica-intima-marrom-neutro");
    expect(app).toContain("route-fallback");
    expect(app).toContain("Preparando a página");
  });

  it("mantém um inventário reproduzível dos assets que dependem do storage atual", () => {
    const inventory = readFileSync(
      resolve(projectRoot, "scripts/google-cloud/inventory-manus-assets.mjs"),
      "utf8"
    );
    const matrix = readFileSync(
      resolve(projectRoot, "docs/migration/PORTABILITY_MATRIX.md"),
      "utf8"
    );

    expect(inventory).toContain("/manus-storage/");
    expect(inventory).toContain("manus-assets.manifest.json");
    expect(inventory).toContain("client/public/__manus__");
    expect(inventory).toContain("Cloud Storage private asset bucket served by Cloud Run");
    expect(inventory).toContain("isTestSource");
    expect(inventory).toContain("if (isTestSource(sourcePath)) continue");
    expect(matrix).toContain("Inventário de portabilidade de mídia");
    expect(matrix).toContain("manus-assets.manifest.json");
    expect(matrix).toContain("roles/storage.objectViewer");
    expect(matrix).toContain("allUsers");
  });

  it("mantém uma cópia reexecutável dos assets para o bucket privado", () => {
    const transferScript = readFileSync(
      resolve(projectRoot, "scripts/google-cloud/copy-manus-assets.sh"),
      "utf8"
    );

    expect(transferScript).toContain("manus-assets.manifest.json");
    expect(transferScript).toContain("Cloud Storage");
    expect(transferScript).toContain("APPLY=YES");
    expect(transferScript).toContain("gsutil");
    expect(transferScript).toContain("curl -fL");
  });

  it("mantém staging privado por padrão e aponta o Firebase Hosting live somente para produção", () => {
    const firebaseConfig = JSON.parse(readFileSync(resolve(projectRoot, "firebase.json"), "utf8"));
    const firebaseProjectExample = readFileSync(resolve(projectRoot, ".firebaserc.example"), "utf8");
    const stagingScript = readFileSync(
      resolve(projectRoot, "scripts/google-cloud/deploy-staging.sh"),
      "utf8"
    );
    const liveScript = readFileSync(
      resolve(projectRoot, "scripts/google-cloud/deploy-production-live.sh"),
      "utf8"
    );
    const runbook = readFileSync(resolve(projectRoot, "docs/migration/STAGING_RUNBOOK.md"), "utf8");

    expect(firebaseConfig.hosting.site).toBe("site-dr-felipe-bulhoes");
    expect(firebaseConfig.hosting.public).toBe("firebase-hosting-empty");
    expect(firebaseConfig.hosting.rewrites).toEqual([
      {
        source: "**",
        run: {
          serviceId: "dr-felipe-site-production",
          region: "southamerica-east1",
          pinTag: true,
        },
      },
    ]);
    expect(firebaseProjectExample).toContain('"site-dr-felipe-bulhoes"');
    expect(stagingScript).toContain('SERVICE_NAME="${SERVICE_NAME:-dr-felipe-site-staging}"');
    expect(stagingScript).toContain("--no-allow-unauthenticated");
    expect(stagingScript).toContain("FIREBASE_HOSTING_PUBLIC_APPROVED=YES");
    expect(liveScript).toContain("FIREBASE_HOSTING_LIVE_APPROVED=YES");
    expect(liveScript).toContain('firebase deploy --only hosting --project "$PROJECT_ID"');
    expect(liveScript).not.toContain("gcloud dns");
    expect(liveScript).not.toContain("customDomains");
    expect(runbook).toContain("cloud-run-site-assets");
    expect(runbook).toContain("não autentica usuários");
    expect(runbook).toContain("FIREBASE_HOSTING_PUBLIC_APPROVED=YES");
  });

  it("não mantém referências ao arquivo antigo do logotipo", () => {
    const files = [
      "client/src/components/Header.tsx",
      "client/src/components/Footer.tsx",
      "client/src/components/CampaignLayout.tsx",
      "client/src/components/EducationalLayout.tsx",
      "client/src/pages/Agendamento.tsx",
    ];

    for (const file of files) {
      const source = readFileSync(resolve(projectRoot, file), "utf8");
      expect(source).not.toContain("logo-landscape_be6628b3.svg");
      expect(source).toMatch(/\/brand\/logo-site-fundo-(claro|escuro)\.png/);
    }
  });

  it("mantém páginas e seções secundárias em carregamento sob demanda", () => {
    const app = readFileSync(resolve(projectRoot, "client/src/App.tsx"), "utf8");
    const home = readFileSync(resolve(projectRoot, "client/src/pages/Home.tsx"), "utf8");

    expect(app).toContain('const Blog = lazy(() => import("./pages/Blog"))');
    expect(home).toContain('lazy(() => import("@/components/FAQSection"))');
    expect(home).toContain("<DeferredSection");
  });

  it("usa o renderizador Markdown leve sem carregar streamdown", () => {
    const files = [
      "client/src/pages/BlogPost.tsx",
    ];

    for (const file of files) {
      const source = readFileSync(resolve(projectRoot, file), "utf8");
      expect(source).toContain("LightMarkdown");
      expect(source).not.toContain('from "streamdown"');
      expect(source).not.toContain('import("streamdown")');
    }
  });

  it("mantém feedback acessível nos CTAs e compartilhamento social rastreado", () => {
    const cta = readFileSync(resolve(projectRoot, "client/src/components/CTAButtonWithAnimation.tsx"), "utf8");
    const share = readFileSync(resolve(projectRoot, "client/src/components/SocialShareButtons.tsx"), "utf8");
    const analytics = readFileSync(resolve(projectRoot, "client/src/lib/analytics.ts"), "utf8");

    expect(cta).toContain("aria-busy={isLoading}");
    expect(cta).toContain("loadingText");
    expect(share).toContain("navigator.share");
    expect(share).toContain("trackSocialShare");
    expect(analytics).toContain('trackEvent("share_content"');
  });

  it("confirma a cópia do link com toast de sucesso e apresenta fallback de erro", () => {
    const share = readFileSync(resolve(projectRoot, "client/src/components/SocialShareButtons.tsx"), "utf8");

    expect(share).toContain('toast.success("Link copiado com sucesso"');
    expect(share).toContain('toast.error("Não foi possível copiar o link"');
    expect(share).toContain('navigator.clipboard?.writeText');
  });

  it("classifica todas as imagens como lazy ou eager e prioriza a imagem LCP da homepage", () => {
    const files = collectTsxFiles(resolve(projectRoot, "client/src"));

    for (const file of files) {
      const source = readFileSync(file, "utf8");
      const imageTags = source.match(/<img[\s\S]*?\/>/g) ?? [];
      for (const imageTag of imageTags) {
        expect(imageTag).toMatch(/loading="(?:lazy|eager)"/);
      }
    }

    const hero = readFileSync(resolve(projectRoot, "client/src/components/HeroSection.tsx"), "utf8");
    expect(hero).toContain('fetchPriority="high"');
    expect(hero).toContain('loading="eager"');
  });

  it("exibe conteúdos relacionados abaixo do compartilhamento e rastreia a seleção no GA4", () => {
    const share = readFileSync(resolve(projectRoot, "client/src/components/SocialShareButtons.tsx"), "utf8");
    const related = readFileSync(resolve(projectRoot, "client/src/components/RelatedContentSection.tsx"), "utf8");
    const analytics = readFileSync(resolve(projectRoot, "client/src/lib/analytics.ts"), "utf8");

    expect(share).toContain("<RelatedContentSection");
    expect(related).toContain("Conteúdos relacionados");
    expect(related).toContain("trackRelatedContentClick");
    expect(analytics).toContain('trackEvent("select_content"');
  });

  it("mantém o protótipo em rotas isoladas e carregadas sob demanda", () => {
    const app = readFileSync(resolve(projectRoot, "client/src/App.tsx"), "utf8");

    expect(app).toContain('lazy(() => import("./pages/PrototypePatientJourney"))');
    expect(app).toContain('/prototipo-jornada-paciente/saude-do-homem');
    expect(app).toContain('/prototipo-jornada-paciente/saude-intima-performance');
    expect(app).toContain('/prototipo-jornada-paciente/engrossamento-peniano');
    expect(app).toContain('/prototipo-jornada-paciente/agendamento');
  });

  it("impede indexação do protótipo e restaura a configuração ao sair", () => {
    const meta = readFileSync(resolve(projectRoot, "client/src/components/prototype/PrototypeMeta.tsx"), "utf8");
    const server = readFileSync(resolve(projectRoot, "server/production.ts"), "utf8");

    expect(meta).toContain('noindex, nofollow, noarchive, nosnippet');
    expect(meta).toContain("robots.remove()");
    expect(meta).toContain("previousRobots");
    expect(server).toContain('req.path.startsWith("/prototipo-jornada-paciente")');
    expect(server).toContain('const NOINDEX_VALUE = "noindex, nofollow, noarchive, nosnippet"');
  });

  it("rastreia o protótipo somente com identificadores fixos de interface", () => {
    const analytics = readFileSync(resolve(projectRoot, "client/src/lib/analytics.ts"), "utf8");
    const prototype = readFileSync(resolve(projectRoot, "client/src/pages/PrototypePatientJourney.tsx"), "utf8");

    expect(analytics).toContain("trackPrototypeEvent");
    expect(analytics).toContain('event_category: "prototype_validation"');
    expect(analytics).not.toContain("prototype_symptom");
    expect(prototype).toContain("Nenhum dado foi enviado");
    expect(prototype).not.toContain("wa.me/");
    expect(prototype).not.toContain("doctoralia.com.br");
  });

  it("documenta a pesquisa e referencia padrões clínicos, regulatórios e de acessibilidade", () => {
    const report = readFileSync(resolve(projectRoot, "PATIENT_JOURNEY_RESEARCH.md"), "utf8");

    expect(report).toContain("WCAG 2.2");
    expect(report).toContain("Resolução CFM nº 2.336/2023");
    expect(report).toContain("SMSNA");
    expect(report).toContain("Arquitetura de informação proposta");
    expect(report).toContain("Mapa de jornadas");
  });

  it("oferece WhatsApp confidencial no protótipo com atribuição e rastreamento centralizados", () => {
    const layout = readFileSync(resolve(projectRoot, "client/src/components/prototype/PrototypeLayout.tsx"), "utf8");
    const whatsapp = readFileSync(resolve(projectRoot, "client/src/components/prototype/PrototypeWhatsAppButton.tsx"), "utf8");

    expect(layout).toContain("<PrototypeWhatsAppButton />");
    expect(whatsapp).toContain("getWhatsAppUrl");
    expect(whatsapp).toContain("trackWhatsAppClick");
    expect(whatsapp).toContain("Prefiro explicar os detalhes durante o atendimento");
    expect(whatsapp).toContain('rel="noopener noreferrer"');
  });

  it("inclui FAQ expansível rastreado na página de engrossamento do protótipo", () => {
    const prototype = readFileSync(resolve(projectRoot, "client/src/pages/PrototypePatientJourney.tsx"), "utf8");

    expect(prototype).toContain("Perguntas frequentes sobre o preenchimento com ácido hialurônico");
    expect(prototype).toContain('id: "faq_increase"');
    expect(prototype).toContain('id: "faq_risks"');
    expect(prototype).toContain('id: "faq_candidate"');
    expect(prototype).toContain('trackPrototypeEvent("faq_open"');
  });

  it("anima as seções de Saúde do Homem e respeita movimento reduzido", () => {
    const prototype = readFileSync(resolve(projectRoot, "client/src/pages/PrototypePatientJourney.tsx"), "utf8");
    const reveal = readFileSync(resolve(projectRoot, "client/src/components/ScrollReveal.tsx"), "utf8");
    const app = readFileSync(resolve(projectRoot, "client/src/App.tsx"), "utf8");

    expect(prototype.match(/<ScrollReveal threshold=\{0\.08\}>/g)?.length).toBeGreaterThanOrEqual(3);
    expect(reveal).toContain('matchMedia("(prefers-reduced-motion: reduce)")');
    expect(app).toContain("!isPrototypeRoute && !isInternalRoute && !isBrandPalettePreview && !isQuietLuxuryPreview && <SplashScreen />");
  });

  it("indica visualmente o hover do FAQ e oferece Voltar ao topo acessível", () => {
    const prototype = readFileSync(resolve(projectRoot, "client/src/pages/PrototypePatientJourney.tsx"), "utf8");
    const backToTop = readFileSync(resolve(projectRoot, "client/src/components/prototype/PrototypeBackToTop.tsx"), "utf8");

    expect(prototype).toContain("hover:border-[#B87333]/45");
    expect(prototype).toContain("group-hover:text-[#9D602A]");
    expect(prototype).toContain("<PrototypeBackToTop />");
    expect(backToTop).toContain("window.scrollY > 520");
    expect(backToTop).toContain('aria-label="Voltar ao topo da página"');
    expect(backToTop).toContain('matchMedia("(prefers-reduced-motion: reduce)")');
  });

  it("permite pesquisar no FAQ sem registrar o termo digitado no analytics", () => {
    const prototype = readFileSync(resolve(projectRoot, "client/src/pages/PrototypePatientJourney.tsx"), "utf8");
    const analytics = readFileSync(resolve(projectRoot, "client/src/lib/analytics.ts"), "utf8");

    expect(prototype).toContain('id="girth-faq-search"');
    expect(prototype).toContain('type="search"');
    expect(prototype).toContain("filteredFaqItems.length");
    expect(prototype).toContain("Nenhuma pergunta encontrada");
    expect(prototype).toContain('trackPrototypeEvent("faq_search", "girth_faq_search", filteredFaqItems.length ? "results_found" : "no_results")');
    expect(analytics).toContain('| "faq_search"');
    expect(prototype).not.toContain('trackPrototypeEvent("faq_search", "girth_faq_search", faqSearch)');
  });

  it("filtra conteúdos do hub por categoria com estado acessível e eventos seguros", () => {
    const prototype = readFileSync(resolve(projectRoot, "client/src/pages/PrototypePatientJourney.tsx"), "utf8");
    const analytics = readFileSync(resolve(projectRoot, "client/src/lib/analytics.ts"), "utf8");

    expect(prototype).toContain('aria-label="Filtrar conteúdos de Saúde do Homem"');
    expect(prototype).toContain("aria-pressed={active}");
    expect(prototype).toContain("filteredContent.length");
    expect(prototype).toContain('trackPrototypeEvent("mens_health_filter", "mens_health_content", category.id)');
    expect(analytics).toContain('| "mens_health_filter"');
  });

  it("destaca dúvidas populares antes da busca sem duplicar as respostas clínicas", () => {
    const prototype = readFileSync(resolve(projectRoot, "client/src/pages/PrototypePatientJourney.tsx"), "utf8");

    expect(prototype).toContain("Dúvidas mais populares");
    expect(prototype).toContain('["faq_duration", "faq_risks", "faq_candidate"]');
    expect(prototype).toContain('trackPrototypeEvent("faq_open", "girth_popular_faq", item.id)');
    expect(prototype).toContain("setFaqSearch(item.title)");
  });

  it("permite limpar filtros e evidencia visualmente a categoria selecionada", () => {
    const prototype = readFileSync(resolve(projectRoot, "client/src/pages/PrototypePatientJourney.tsx"), "utf8");

    expect(prototype).toContain("Limpar filtros");
    expect(prototype).toContain('disabled={activeCategory === "all"}');
    expect(prototype).toContain('setActiveCategory("all")');
    expect(prototype).toContain('trackPrototypeEvent("mens_health_filter", "mens_health_content", "clear_filters")');
    expect(prototype).toContain('ring-2 ring-[#B87333]/35 ring-offset-2');
  });

  it("anima a lista filtrada e respeita a preferência de movimento reduzido", () => {
    const prototype = readFileSync(resolve(projectRoot, "client/src/pages/PrototypePatientJourney.tsx"), "utf8");

    expect(prototype).toContain('AnimatePresence mode="popLayout"');
    expect(prototype).toContain("const shouldReduceMotion = useReducedMotion()");
    expect(prototype).toContain("layout={!shouldReduceMotion}");
    expect(prototype).toContain("duration: shouldReduceMotion ? 0 : 0.22");
  });

  it("oferece recuperação rápida quando a lista filtrada não possui resultados", () => {
    const prototype = readFileSync(resolve(projectRoot, "client/src/pages/PrototypePatientJourney.tsx"), "utf8");

    expect(prototype).toContain("Nenhum resultado encontrado");
    expect(prototype).toContain("Limpar filtros e mostrar todos");
    expect(prototype).toContain('trackPrototypeEvent("mens_health_filter", "mens_health_content", "empty_state_clear")');
    expect(prototype).toContain('key="empty-filter-state"');
  });

  it("oferece navegação inferior mobile para WhatsApp, FAQ e contato", () => {
    const navigation = readFileSync(resolve(projectRoot, "client/src/components/prototype/PrototypeMobileBottomNav.tsx"), "utf8");
    const layout = readFileSync(resolve(projectRoot, "client/src/components/prototype/PrototypeLayout.tsx"), "utf8");
    const prototype = readFileSync(resolve(projectRoot, "client/src/pages/PrototypePatientJourney.tsx"), "utf8");
    const floatingWhatsApp = readFileSync(resolve(projectRoot, "client/src/components/prototype/PrototypeWhatsAppButton.tsx"), "utf8");

    expect(navigation).toContain('aria-label="Atalhos de contato do protótipo"');
    expect(navigation).toContain('destination("faq-engrossamento")');
    expect(navigation).toContain('href="mailto:contato@felipebulhoes.com"');
    expect(navigation).toContain('pb-[max(env(safe-area-inset-bottom),0.5rem)]');
    expect(navigation).toContain('trackWhatsAppClick("prototype_patient_journey_mobile_bottom_nav")');
    expect(layout).toContain("<PrototypeMobileBottomNav />");
    expect(prototype).toContain('id="faq-engrossamento"');
    expect(floatingWhatsApp).toContain("md:flex");
  });

  it("não carrega código da plataforma Manus nem chama a API desligada", () => {
    const vite = readFileSync(resolve(projectRoot, "vite.config.ts"), "utf8");
    const main = readFileSync(resolve(projectRoot, "client/src/main.tsx"), "utf8");

    expect(vite).not.toContain("vite-plugin-manus-runtime");
    expect(vite).not.toContain("manus-debug-collector");
    expect(main).not.toContain("/api/trpc");
  });

  it("não pede dado sem uso nem confirma envio que ainda depende do paciente", () => {
    const quick = readFileSync(resolve(projectRoot, "client/src/components/QuickContactForm.tsx"), "utf8");
    const contact = readFileSync(resolve(projectRoot, "client/src/pages/Contato.tsx"), "utf8");
    const home = readFileSync(resolve(projectRoot, "client/src/pages/Home.tsx"), "utf8");
    const policy = readFileSync(resolve(projectRoot, "client/src/pages/PrivacyPolicy.tsx"), "utf8");

    for (const form of [quick, contact]) {
      expect(form).not.toContain('type="email"');
      expect(form).not.toContain("Mensagem Enviada!");
      expect(form).toContain("Conclua o envio no WhatsApp");
      expect(form).not.toContain("await fireFormConversionEvents");
    }
    expect(home).not.toContain("NewsletterSection");
    expect(policy).toContain("Este site não mantém banco de dados de pacientes");
    expect(policy).not.toContain("Backups regulares");
  });

  it("exibe o CRM correto na Política de Privacidade", () => {
    const privacyPolicy = readFileSync(resolve(projectRoot, "client/src/pages/PrivacyPolicy.tsx"), "utf8");

    expect(privacyPolicy).toContain("CRM-SP 202291");
    expect(privacyPolicy).not.toContain("CRM-SP 000000");
    expect(privacyPolicy).toContain("TikTok Ads");
    expect(privacyPolicy).toContain("Não compartilhamos dados de saúde com plataformas de publicidade");
    expect(privacyPolicy).toContain("que não resultem em agendamento são mantidos por até 180 dias");
    expect(privacyPolicy).toContain("Resolução CD/ANPD nº 19/2024");
    expect(privacyPolicy).not.toContain("Privacy Shield");
  });

  it("deixa o site legível para buscadores e assistentes de IA", () => {
    const robots = readFileSync(resolve(projectRoot, "client/public/robots.txt"), "utf8");
    const llms = readFileSync(resolve(projectRoot, "client/public/llms.txt"), "utf8");
    const prerender = readFileSync(resolve(projectRoot, "scripts/prerender.mjs"), "utf8");
    const html = readFileSync(resolve(projectRoot, "client/index.html"), "utf8");

    expect(robots).not.toMatch(/Disallow:\s*\/\s*$/m);
    for (const bot of ["OAI-SearchBot", "GPTBot", "ClaudeBot", "PerplexityBot", "Google-Extended", "Bingbot"]) {
      expect(robots).toContain(`User-agent: ${bot}`);
    }
    expect(llms).toContain("https://felipebulhoes.com/llms-full.txt");
    expect(llms).toContain("/preenchimento-peniano");
    expect(prerender).toContain("llms-full.txt");
    // O texto do carregamento fica no CSS, para não aparecer no HTML lido pelos robôs.
    expect(html).not.toContain(">Preparando sua experiência<");
  });

  it("mostra o texto pré-renderizado quando um pedaço do código falha (evita soft 404)", () => {
    const boundary = readFileSync(resolve(projectRoot, "client/src/components/ErrorBoundary.tsx"), "utf8");
    const main = readFileSync(resolve(projectRoot, "client/src/main.tsx"), "utf8");

    expect(main).toContain("capturePrerenderSnapshot(root)");
    expect(boundary).toContain("getPrerenderSnapshot()");
    expect(boundary).not.toContain("An unexpected error occurred");
    expect(boundary).not.toContain("error?.stack");
  });

  it("os 5 guias têm perguntas frequentes com resposta no HTML (AEO)", () => {
    const faq = readFileSync(resolve(projectRoot, "client/src/components/GuideFAQ.tsx"), "utf8");
    expect(faq).toContain("<details");
    expect(faq).toContain("<FAQSchema");

    const guides = {
      DisfuncaoEretil: "disfuncaoEretil",
      CalculosRenais: "calculosRenais",
      Hipogonadismo: "hipogonadismo",
      CancerProstata: "cancerProstata",
      InfeccaoUrinaria: "infeccaoUrinaria",
    };
    for (const [file, key] of Object.entries(guides)) {
      const page = readFileSync(resolve(projectRoot, `client/src/pages/${file}.tsx`), "utf8");
      expect(page, file).toContain(`<GuideFAQ {...GUIDE_FAQS.${key}} />`);
    }
  });
});
