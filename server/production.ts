import compression from "compression";
import express, { type Request, type Response } from "express";
import { Storage } from "@google-cloud/storage";
import { existsSync, promises as fs } from "node:fs";
import { resolve } from "node:path";
import {
  CANONICAL_ORIGIN,
  getRequestHostname,
  getSeoRedirectTarget,
  getSpaResponseStatus,
  injectCanonicalMetadata,
  withRedirectSearch,
} from "./_core/seo";
import { isIndexableSitePath, normalizeSitePath } from "../shared/siteRoutes";
import { registerOutboundRedirects } from "./outboundRedirects";
import { registerSiteSearchLog } from "./siteSearchLog";
import { registerMetaVisit } from "./metaVisit";

const NOINDEX_VALUE = "noindex, nofollow, noarchive, nosnippet";
const DEFAULT_LEGACY_ASSET_ORIGIN = "https://felipebulhoes.com";
const DEFAULT_ASSET_CACHE_CONTROL = "public, max-age=31536000, immutable";
// Em observação: só registra bloqueios. Trocar para Content-Security-Policy depois de validar em produção.
const CONTENT_SECURITY_POLICY =
  "default-src 'self'; script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://www.google-analytics.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://use.typekit.net https://p.typekit.net; font-src 'self' data: https://fonts.gstatic.com https://use.typekit.net https://p.typekit.net; img-src 'self' data: blob: https:; connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com https://pagead2.googlesyndication.com; frame-src https://www.google.com https://www.youtube.com https://www.youtube-nocookie.com; object-src 'none'; base-uri 'self'; frame-ancestors 'self'";

const removedPageRedirects: Record<string, string> = {
  "/local/clinovi-campinas": "/local/campinas-day-hospital",
  "/local/clinovi-moema": "/local/cult-med-vila-olimpia",
  "/local/clinovi-paulista": "/local/cult-med-vila-olimpia",
  "/local/clinovi-pinheiros": "/local/cult-med-vila-olimpia",
  "/blog/urologista-pinheiros-zona-oeste-sp": "/urologista-sao-paulo",
  "/local/clinovi-sbc": "/consultorios",
  "/blog/urologista-sao-paulo-paulista-moema": "/urologista-sao-paulo",
  "/urologista-moema": "/urologista-sao-paulo",
  "/blog/urologista-abc-sao-bernardo-santo-andre": "/consultorios",
};

// Endereços com erro de digitação, apelidos e o arquivo da casca da aplicação.
const correctedUrlRedirects: Record<string, string> = {
  "/educativo/cancer-de-prostata": "/educativo/cancer-prostata",
  "/canetas-emagrecedoras": "/guia-glp1",
  "/index.html": "/",
};

const anchorRedirects: Record<string, string> = {
  "/inicio": "/#inicio",
  "/especialidades": "/#especialidades",
  "/depoimentos": "/#depoimentos",
};

const pageRedirects: Record<string, string> = { ...removedPageRedirects, ...correctedUrlRedirects, ...anchorRedirects };

export type PrivateAsset = {
  contentType: string;
  cacheControl?: string;
  contentDisposition?: string;
  etag?: string;
  size?: number;
  createReadStream: () => NodeJS.ReadableStream;
};

export type PortableAssetProvider = (key: string) => Promise<PrivateAsset | null>;

export type PortablePublicAppOptions = {
  staticDirectory?: string;
  prerenderDirectory?: string;
  legacyAssetOrigin?: string;
  assetProvider?: PortableAssetProvider;
};

function applySecurityHeaders(_req: Request, res: Response, next: () => void) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Content-Security-Policy-Report-Only", CONTENT_SECURITY_POLICY);
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=()");
  next();
}

function applyNoindexHeaders(res: Response) {
  res.setHeader("X-Robots-Tag", NOINDEX_VALUE);
}

// HTML público: o navegador sempre revalida; a CDN guarda por 5 minutos.
// Cada publicação republica o Hosting, que limpa a CDN.
const PUBLIC_HTML_CACHE_CONTROL = "public, max-age=0, s-maxage=300";

function sendSpaHtml(res: Response, page: string, requestPath: string) {
  const status = getSpaResponseStatus(requestPath);
  const indexable = isIndexableSitePath(requestPath);
  if (!indexable) applyNoindexHeaders(res);
  if (status === 200 && indexable) res.setHeader("Cache-Control", PUBLIC_HTML_CACHE_CONTROL);
  // Sem cabeçalho, a CDN guardaria o 404 de rota por conta própria.
  if (status === 404) res.setHeader("Cache-Control", "no-store");
  res.status(status).type("html").send(page);
}

type PrerenderedPage = { html: string; jsonLd: { id: string; json: string }[] };

async function readPrerenderedPage(directory: string, requestPath: string): Promise<PrerenderedPage | null> {
  if (!isIndexableSitePath(requestPath)) return null;
  const pathname = normalizeSitePath(requestPath);
  const key = pathname === "/" ? "index" : pathname.slice(1).replaceAll("/", "__");
  try {
    return JSON.parse(await fs.readFile(resolve(directory, `${key}.json`), "utf8")) as PrerenderedPage;
  } catch {
    return null;
  }
}

function injectPrerenderedPage(page: string, prerendered: PrerenderedPage | null) {
  if (!prerendered) return page;
  const scripts = prerendered.jsonLd
    .map(({ id, json }) => `<script id="${id}" type="application/ld+json">${json.replace(/</g, "\\u003c")}</script>`)
    .join("");
  return page
    .replace("</head>", () => `${scripts}</head>`)
    .replace("<!--prerender-outlet-->", () => prerendered.html);
}

function getStaticDirectory(staticDirectory?: string) {
  return staticDirectory ?? resolve(import.meta.dirname, "public");
}

function normalizeLegacyAssetOrigin(value: string) {
  return value.replace(/\/+$/, "");
}

function isSafeAssetKey(value: string | undefined): value is string {
  return Boolean(value && !value.includes("..") && !value.includes("\\") && !value.startsWith("/"));
}

function isObjectNotFound(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error && (error as { code?: number }).code === 404;
}

/**
 * Creates an authenticated reader for a private Cloud Storage bucket.
 * Cloud Run supplies Application Default Credentials through its service identity;
 * the bucket never needs an allUsers IAM grant.
 */
export function createCloudStorageAssetProvider(bucketName: string): PortableAssetProvider {
  const bucket = new Storage().bucket(bucketName);

  return async key => {
    const file = bucket.file(`site-assets/${key}`);

    try {
      const [metadata] = await file.getMetadata();
      const size =
        typeof metadata.size === "number"
          ? metadata.size
          : metadata.size
            ? Number.parseInt(metadata.size, 10)
            : undefined;

      return {
        contentType: metadata.contentType ?? "application/octet-stream",
        cacheControl: metadata.cacheControl ?? DEFAULT_ASSET_CACHE_CONTROL,
        contentDisposition: metadata.contentDisposition,
        etag: metadata.etag,
        size: Number.isFinite(size) ? size : undefined,
        createReadStream: () => file.createReadStream(),
      };
    } catch (error) {
      if (isObjectNotFound(error)) return null;
      throw error;
    }
  };
}

function applyAssetHeaders(res: Response, asset: PrivateAsset) {
  res.setHeader("Content-Type", asset.contentType);
  res.setHeader("Cache-Control", asset.cacheControl ?? DEFAULT_ASSET_CACHE_CONTROL);
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (asset.contentDisposition) res.setHeader("Content-Disposition", asset.contentDisposition);
  if (asset.etag) res.setHeader("ETag", asset.etag);
  if (asset.size !== undefined) res.setHeader("Content-Length", asset.size);
}

/**
 * Produces the public-only Cloud Run application.
 *
 * Administrative APIs, uploads and platform OAuth are intentionally unavailable
 * until their Google Cloud replacements are provisioned and reviewed. This keeps
 * the staging service useful for SEO and presentation QA without accidentally
 * exposing an unauthenticated admin surface.
 */
export function createPortablePublicApp(options: PortablePublicAppOptions = {}) {
  const app = express();
  app.disable("x-powered-by");
  const staticDirectory = getStaticDirectory(options.staticDirectory);
  const prerenderDirectory = options.prerenderDirectory ?? resolve(staticDirectory, "..", "prerender");
  const assetProvider =
    options.assetProvider ??
    (process.env.GCS_ASSET_BUCKET ? createCloudStorageAssetProvider(process.env.GCS_ASSET_BUCKET) : undefined);
  const legacyAssetOrigin = normalizeLegacyAssetOrigin(
    options.legacyAssetOrigin ?? process.env.LEGACY_ASSET_ORIGIN ?? DEFAULT_LEGACY_ASSET_ORIGIN
  );

  if (!existsSync(staticDirectory)) {
    throw new Error(`Build público não encontrado em ${staticDirectory}. Execute pnpm build:portable.`);
  }

  // O Firebase Hosting não comprime as respostas vindas do Cloud Run. O filtro
  // padrão ignora formatos já comprimidos, como imagens e vídeos.
  app.use(compression({ threshold: 1024 }));

  app.use(applySecurityHeaders);

  app.use((req, res, next) => {
    if (req.path.startsWith("/admin/") || req.path.startsWith("/prototipo-jornada-paciente")) {
      applyNoindexHeaders(res);
    }

    if (req.path.startsWith("/admin/")) {
      res.status(404).end();
      return;
    }

    if (req.path === "/api" || req.path.startsWith("/api/")) {
      res.status(503).json({ error: "API indisponível durante a migração" });
      return;
    }

    next();
  });

  app.use((req, res, next) => {
    const host = getRequestHostname(req.headers, req.hostname);
    let target: string | null;
    try {
      target = getSeoRedirectTarget(host, req.originalUrl, pageRedirects);
    } catch {
      // Endereço que não dá para interpretar: erro de quem pediu, não do servidor.
      res.setHeader("Cache-Control", "no-store");
      res.status(400).type("text/plain").send("Bad request");
      return;
    }
    if (target) {
      res.redirect(301, target);
      return;
    }
    next();
  });

  // Fica antes do express.static, para /index.html não sair como arquivo.
  for (const [from, to] of Object.entries(pageRedirects)) {
    app.get(from, (req, res) => {
      const { search } = new URL(req.originalUrl, CANONICAL_ORIGIN);
      res.redirect(301, withRedirectSearch(to, search));
    });
  }

  registerOutboundRedirects(app);
  registerSiteSearchLog(app);
  registerMetaVisit(app);

  app.get("/manus-storage/*", async (req, res, next) => {
    const assetKey = (req.params as { 0?: string })[0];
    if (!isSafeAssetKey(assetKey)) {
      res.status(400).end();
      return;
    }

    const localAssetPath = resolve(staticDirectory, "manus-storage", assetKey);

    if (assetProvider) {
      try {
        const asset = await assetProvider(assetKey);
        if (!asset) {
          if (existsSync(localAssetPath)) {
            res.setHeader("Cache-Control", DEFAULT_ASSET_CACHE_CONTROL);
            res.sendFile(localAssetPath);
            return;
          }
          res.status(404).end();
          return;
        }

        applyAssetHeaders(res, asset);
        const stream = asset.createReadStream();
        stream.once("error", next).pipe(res);
        return;
      } catch (error) {
        next(error);
        return;
      }
    }

    // Compatibility bridge for local development and pre-migration staging only.
    // Cloud Run uses GCS_ASSET_BUCKET and its service identity instead.
    res.redirect(302, `${legacyAssetOrigin}/manus-storage/${encodeURIComponent(assetKey)}`);
  });

  // Os arquivos de /assets têm o hash do conteúdo no nome, então podem ficar em
  // cache por um ano. O HTML fica só 5 minutos na CDN (ver PUBLIC_HTML_CACHE_CONTROL).
  app.use(
    "/assets",
    express.static(resolve(staticDirectory, "assets"), {
      index: false,
      fallthrough: true,
      immutable: true,
      maxAge: "1y",
    })
  );

  // Arquivo versionado que não existe nesta versão: 404 curto, sem cache e sem a casca da SPA.
  app.use("/assets", (_req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.status(404).type("text/plain").send("Not found");
  });

  // Logotipos: 30 dias. Para trocar um logotipo, use um nome de arquivo novo.
  app.use(
    "/brand",
    express.static(resolve(staticDirectory, "brand"), {
      index: false,
      fallthrough: true,
      maxAge: "30d",
    })
  );

  // Ícones e manifesto: 1 dia. robots.txt, sitemap.xml e llms.txt continuam sem cache.
  app.use(
    express.static(staticDirectory, {
      index: false,
      fallthrough: true,
      setHeaders: (res, filePath) => {
        if (/\.(png|ico|svg|webmanifest)$/i.test(filePath)) {
          res.setHeader("Cache-Control", "public, max-age=86400");
        }
      },
    })
  );

  app.use("*", async (req, res, next) => {
    try {
      const template = await fs.readFile(resolve(staticDirectory, "index.html"), "utf8");
      const page = injectCanonicalMetadata(template, req.originalUrl);
      const prerendered = await readPrerenderedPage(prerenderDirectory, req.originalUrl);
      sendSpaHtml(res, injectPrerenderedPage(page, prerendered), req.originalUrl);
    } catch (error) {
      next(error);
    }
  });

  return app;
}

async function startPortableServer() {
  const app = createPortablePublicApp();
  const port = Number.parseInt(process.env.PORT ?? "8080", 10);
  const host = process.env.HOST ?? "0.0.0.0";

  app.listen(port, host, () => {
    console.log(`Servidor público portátil disponível em http://${host}:${port}`);
  });
}

if (process.env.NODE_ENV !== "test") {
  startPortableServer().catch(error => {
    console.error(error);
    process.exitCode = 1;
  });
}
