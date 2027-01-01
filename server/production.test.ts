import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer, get, type Server } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Readable } from "node:stream";
import { createPortablePublicApp } from "./production";

const platformOnlyVariables = [
  "BUILT_IN_FORGE_API_URL",
  "BUILT_IN_FORGE_API_KEY",
  "OAUTH_SERVER_URL",
  "VITE_APP_ID",
] as const;

describe("runtime público portátil", () => {
  let staticDirectory: string;
  let server: Server;
  let baseUrl: string;

  beforeEach(async () => {
    staticDirectory = mkdtempSync(join(tmpdir(), "felipe-site-public-"));
    writeFileSync(
      join(staticDirectory, "index.html"),
      '<!doctype html><html lang="pt-BR"><head><title>Fallback</title></head><body><div id="root"></div></body></html>'
    );

    server = createServer(createPortablePublicApp({ staticDirectory }));
    await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
    const address = server.address();
    if (!address || typeof address === "string") throw new Error("Servidor de teste sem porta");
    baseUrl = `http://127.0.0.1:${address.port}`;
  });

  // O fetch arruma o endereço antes de enviar; aqui ele precisa chegar torto ao servidor.
  const rawGet = (path: string) =>
    new Promise<{ status?: number; location?: string }>((resolve, reject) => {
      get({ host: "127.0.0.1", port: new URL(baseUrl).port, path, agent: false }, res => {
        res.resume();
        resolve({ status: res.statusCode, location: res.headers.location });
      }).on("error", reject);
    });

  afterEach(async () => {
    await new Promise<void>((resolve, reject) => server.close(error => (error ? reject(error) : resolve())));
    rmSync(staticDirectory, { recursive: true, force: true });
  });

  it("entrega o conteúdo pré-renderizado só nas rotas indexáveis", async () => {
    writeFileSync(
      join(staticDirectory, "index.html"),
      '<!doctype html><html lang="pt-BR"><head><title>Página</title></head><body><div id="root"><!--prerender-outlet--></div></body></html>'
    );
    const prerender = join(staticDirectory, "..", "prerender");
    mkdirSync(prerender, { recursive: true });
    writeFileSync(
      join(prerender, "sobre.json"),
      JSON.stringify({ html: "<h1>Texto $& real</h1>", jsonLd: [{ id: "schema-x", json: '{"a":"</script>"}' }] })
    );

    try {
      const html = await (await fetch(`${baseUrl}/sobre`)).text();
      expect(html).toContain("<h1>Texto $& real</h1>");
      expect(html).toContain('<script id="schema-x" type="application/ld+json">{"a":"\\u003c/script>"}</script>');

      const unknown = await fetch(`${baseUrl}/inexistente`);
      expect(unknown.status).toBe(404);
      expect(await unknown.text()).not.toContain("Texto");
    } finally {
      rmSync(prerender, { recursive: true, force: true });
    }
  });

  it("comprime respostas de texto quando o cliente aceita gzip", async () => {
    writeFileSync(
      join(staticDirectory, "index.html"),
      `<!doctype html><html lang="pt-BR"><head><title>Página</title></head><body>${"conteúdo ".repeat(500)}</body></html>`
    );

    const response = await fetch(`${baseUrl}/`, { headers: { "accept-encoding": "gzip" } });

    expect(response.status).toBe(200);
    expect(response.headers.get("content-encoding")).toBe("gzip");
    expect(response.headers.get("vary")?.toLowerCase()).toContain("accept-encoding");
    expect(response.headers.get("cache-control") ?? "").not.toContain("immutable");
    expect(await response.text()).toContain("conteúdo");
  });

  it("guarda em cache longo somente os arquivos versionados de /assets", async () => {
    mkdirSync(join(staticDirectory, "assets"));
    writeFileSync(join(staticDirectory, "assets", "index-abc123.js"), "console.log('ok');");
    writeFileSync(join(staticDirectory, "robots.txt"), "User-agent: *");

    const asset = await fetch(`${baseUrl}/assets/index-abc123.js`);
    const rootFile = await fetch(`${baseUrl}/robots.txt`);

    expect(asset.status).toBe(200);
    expect(asset.headers.get("cache-control")).toBe("public, max-age=31536000, immutable");
    expect(rootFile.status).toBe(200);
    expect(rootFile.headers.get("cache-control")).toBe("public, max-age=0");
  });

  it("guarda o logotipo por 30 dias e os ícones por 1 dia, sem cache nos arquivos de texto", async () => {
    mkdirSync(join(staticDirectory, "brand"));
    writeFileSync(join(staticDirectory, "brand", "logo-site-fundo-claro.png"), "png");
    writeFileSync(join(staticDirectory, "favicon-32.png"), "png");
    writeFileSync(join(staticDirectory, "llms.txt"), "# Dr. Felipe de Bulhões");

    const logo = await fetch(`${baseUrl}/brand/logo-site-fundo-claro.png`);
    const icon = await fetch(`${baseUrl}/favicon-32.png`);
    const llms = await fetch(`${baseUrl}/llms.txt`);

    expect(logo.status).toBe(200);
    expect(logo.headers.get("cache-control")).toBe("public, max-age=2592000");
    expect(icon.status).toBe(200);
    expect(icon.headers.get("cache-control")).toBe("public, max-age=86400");
    expect(llms.status).toBe(200);
    expect(llms.headers.get("cache-control")).toBe("public, max-age=0");
  });

  it("deixa a CDN guardar por 5 minutos o HTML das rotas indexáveis, sem cookie", async () => {
    for (const path of ["/", "/sobre"]) {
      const response = await fetch(`${baseUrl}${path}`);

      expect(response.status).toBe(200);
      expect(response.headers.get("cache-control")).toBe("public, max-age=0, s-maxage=300");
      expect(response.headers.get("vary")).toContain("Accept-Encoding");
      expect(response.headers.get("set-cookie")).toBeNull();
    }
  });

  it("entrega o mesmo HTML e o mesmo cache com parâmetros de campanha", async () => {
    const plain = await fetch(`${baseUrl}/sobre`);
    const tagged = await fetch(`${baseUrl}/sobre?utm_source=x&fbclid=abc`);

    expect(tagged.status).toBe(200);
    expect(tagged.headers.get("cache-control")).toBe("public, max-age=0, s-maxage=300");
    expect(await tagged.text()).toBe(await plain.text());
  });

  it("não deixa a CDN guardar por conta própria o 404 de rota nem as páginas não indexáveis", async () => {
    const unknown = await fetch(`${baseUrl}/rota-que-nao-existe`);
    const prototype = await fetch(`${baseUrl}/prototipo-jornada-paciente`);

    expect(unknown.status).toBe(404);
    expect(unknown.headers.get("cache-control")).toBe("no-store");
    expect(prototype.headers.get("cache-control") ?? "").not.toContain("s-maxage");
    expect(prototype.headers.get("x-robots-tag")).toContain("noindex");
  });

  it("responde 404 curto e sem cache para arquivo de /assets que não existe", async () => {
    mkdirSync(join(staticDirectory, "assets"));
    writeFileSync(join(staticDirectory, "assets", "index-abc123.js"), "console.log('ok');");

    for (const path of ["/assets/nao-existe-abc123.js", "/assets/nao-existe-abc123.css", "/assets/"]) {
      const response = await fetch(`${baseUrl}${path}`);
      const body = await response.text();

      expect(response.status).toBe(404);
      expect(response.headers.get("cache-control")).toBe("no-store");
      expect(response.headers.get("content-type")).toContain("text/plain");
      expect(body).not.toContain("<html");
    }

    expect((await fetch(`${baseUrl}/assets/index-abc123.js`)).status).toBe(200);
  });

  it("não põe cache de CDN nos redirecionamentos", async () => {
    for (const path of ["/index.html", "/local/clinovi-moema", "/urologista-moema"]) {
      const response = await fetch(`${baseUrl}${path}`, { redirect: "manual" });

      expect(response.status).toBe(301);
      expect(response.headers.get("cache-control") ?? "").not.toContain("s-maxage");
    }

    const shortLink = await fetch(`${baseUrl}/instagram`, { redirect: "manual" });
    expect(shortLink.status).toBe(302);
    expect(shortLink.headers.get("cache-control")).toBe("no-store");
  });

  it.each([
    ["/canetas-emagrecedoras", "/guia-glp1"],
    ["/index.html", "/"],
    ["/educativo/cancer-de-prostata", "/educativo/cancer-prostata"],
    ["/local/clinovi-moema", "/local/cult-med-vila-olimpia"],
    ["/urologista-moema", "/urologista-sao-paulo"],
  ])("redireciona %s para %s com 301", async (from, to) => {
    const response = await fetch(`${baseUrl}${from}`, { redirect: "manual" });

    expect(response.status).toBe(301);
    expect(response.headers.get("location")).toBe(to);
  });

  it("leva o endereço antigo em domínio alternativo ao destino final em um salto só", async () => {
    const response = await fetch(`${baseUrl}/local/clinovi-moema`, {
      redirect: "manual",
      headers: { "x-forwarded-host": "www.felipebulhoes.com" },
    });

    expect(response.status).toBe(301);
    expect(response.headers.get("location")).toBe("https://felipebulhoes.com/local/cult-med-vila-olimpia");
  });

  it("inclui os patches exigidos pelo pnpm antes da instalação no container", () => {
    const dockerfile = readFileSync(new URL("../Dockerfile", import.meta.url), "utf8");

    expect(dockerfile).toContain("COPY package.json pnpm-lock.yaml ./");
    expect(dockerfile).toContain("COPY patches ./patches");
    expect(dockerfile).not.toContain("COPY package.json pnpm-lock.yaml patches/ ./");
    expect(dockerfile.indexOf("COPY patches ./patches")).toBeLessThan(
      dockerfile.indexOf("RUN pnpm install --frozen-lockfile")
    );
  });

  it("repete erros transitórios de transporte ao copiar assets legados", () => {
    const copyScript = readFileSync(
      new URL("../scripts/google-cloud/copy-manus-assets.sh", import.meta.url),
      "utf8"
    );

    expect(copyScript).toContain("--retry 3 --retry-all-errors");
    expect(copyScript).toContain("--connect-timeout 20 --max-time 180");
  });

  it("mantém o preview de produção separado do Hosting live e protegido por confirmações", () => {
    const previewConfig = JSON.parse(
      readFileSync(new URL("../firebase.production-preview.json", import.meta.url), "utf8")
    );
    const previewScript = readFileSync(
      new URL("../scripts/google-cloud/deploy-production-preview.sh", import.meta.url),
      "utf8"
    );

    expect(previewConfig.hosting.site).toBe("site-dr-felipe-bulhoes");
    expect(previewConfig.hosting.rewrites).toEqual([
      {
        source: "**",
        run: {
          serviceId: "dr-felipe-site-production",
          region: "southamerica-east1",
          pinTag: true,
        },
      },
    ]);
    expect(previewScript).toContain('PREVIEW_CHANNEL="${PREVIEW_CHANNEL:-production-candidate}"');
    expect(previewScript).toContain("FIREBASE_PREVIEW_PUBLIC_APPROVED=YES");
    expect(previewScript).toContain('firebase --config firebase.production-preview.json hosting:channel:deploy "$PREVIEW_CHANNEL"');
    expect(previewScript).toContain("--no-invoker-iam-check");
    expect(previewScript).not.toContain("firebase deploy --only hosting");
    expect(previewScript).not.toContain("gcloud dns");
    expect(previewScript).not.toContain("add-iam-policy-binding");
    expect(previewScript).not.toContain('member="allUsers"');
  });

  it("publica o Hosting live somente para o serviço de produção após confirmação explícita", () => {
    const liveConfig = JSON.parse(readFileSync(new URL("../firebase.json", import.meta.url), "utf8"));
    const liveScript = readFileSync(
      new URL("../scripts/google-cloud/deploy-production-live.sh", import.meta.url),
      "utf8"
    );

    expect(liveConfig.hosting.rewrites).toEqual([
      {
        source: "**",
        run: {
          serviceId: "dr-felipe-site-production",
          region: "southamerica-east1",
          pinTag: true,
        },
      },
    ]);
    expect(liveScript).toContain("FIREBASE_HOSTING_LIVE_APPROVED=YES");
    expect(liveScript).toContain('firebase deploy --only hosting --project "$PROJECT_ID"');
    expect(liveScript).toContain("run.googleapis.com/invoker-iam-disabled");
    expect(liveScript).not.toContain("gcloud dns");
    expect(liveScript).not.toContain("customDomains");
  });

  it("publica automaticamente só depois de testar a revisão nova, sem tocar em DNS ou IAM", () => {
    const pipeline = readFileSync(new URL("../cloudbuild.deploy.yaml", import.meta.url), "utf8");
    const order = ["id: build", "id: push", "id: deploy-cloud-run", "id: smoke-test", "id: deploy-hosting"].map(step =>
      pipeline.indexOf(step)
    );

    expect(order.every(position => position >= 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(pipeline).toContain("_SERVICE: dr-felipe-site-production");
    expect(pipeline).toContain('test "$$insta" = "302"');
    expect(pipeline).toContain("deploy --only hosting");
    expect(pipeline).not.toContain("gcloud dns");
    expect(pipeline).not.toContain("add-iam-policy-binding");
    expect(pipeline).not.toContain("--service-account");
    expect(pipeline).not.toContain("--set-env-vars");
  });

  it("mantém o desafio HTTP ACME temporário até o certificado do domínio ser confirmado", () => {
    const challenge = readFileSync(
      new URL(
        "../client/public/.well-known/acme-challenge/2JxXwOsY0xJYLWvouKpD26LusHjH7OjUVG_uxKIccav1QFiTeCzTdBi6FzgxYiw2",
        import.meta.url
      ),
      "utf8"
    ).trim();

    expect(challenge).toBe(
      "2JxXwOsY0xJYLWvouKpD26LusHjH7OjUVG_uxKIccav1QFiTeCzTdBi6FzgxYiw2.M0-GObbb5ePi63ASQsPKBrDqfgayGnOWpyrEF0nHqug"
    );
  });

  it("inicia sem as variáveis exclusivas da hospedagem atual", () => {
    const previous = new Map(platformOnlyVariables.map(name => [name, process.env[name]]));

    try {
      for (const name of platformOnlyVariables) delete process.env[name];
      expect(() => createPortablePublicApp({ staticDirectory })).not.toThrow();
    } finally {
      for (const [name, value] of previous) {
        if (value === undefined) delete process.env[name];
        else process.env[name] = value;
      }
    }
  });

  it("entrega conteúdo público com metatags canônicas server-side", async () => {
    const response = await fetch(`${baseUrl}/`);
    const html = await response.text();

    expect(response.status).toBe(200);
    expect(response.headers.get("x-content-type-options")).toBe("nosniff");
    expect(html).toContain('<link rel="canonical" href="https://felipebulhoes.com/" />');
    expect(html).toContain('property="og:url" content="https://felipebulhoes.com/"');
  });

  it("preserva redirecionamentos públicos críticos", async () => {
    const response = await fetch(`${baseUrl}/local/clinovi-moema`, { redirect: "manual" });

    expect(response.status).toBe(301);
    expect(response.headers.get("location")).toBe("/local/cult-med-vila-olimpia");
  });

  it("preserva a atribuição no 301 e mantém a canonical do destino sem parâmetros", async () => {
    const search = "?utm_source=teste&utm_medium=cpc&utm_campaign=site&utm_content=a%26b&utm_term=x%20y&gclid=123&fbclid=456";
    const response = await fetch(`${baseUrl}/canetas-emagrecedoras${search}`, { redirect: "manual" });

    expect(response.status).toBe(301);
    expect(response.headers.get("location")).toBe(`/guia-glp1${search}`);
    const page = await fetch(new URL(response.headers.get("location")!, baseUrl));
    expect(page.status).toBe(200);
    expect(await page.text()).toContain('<link rel="canonical" href="https://felipebulhoes.com/guia-glp1" />');
  });

  it.each([
    ["/inicio?utm_source=teste", "/?utm_source=teste#inicio"],
    ["/local/clinovi-moema?gbraid=abc", "/local/cult-med-vila-olimpia?gbraid=abc"],
    ["/$?wbraid=abc", "/?wbraid=abc"],
    ["/blog?q=%7Bsearch_term_string%7D&gclid=abc", "/blog?gclid=abc"],
  ])("mantém a campanha ao redirecionar %s", async (from, to) => {
    const response = await fetch(baseUrl + from, { redirect: "manual" });
    expect(response.status).toBe(301);
    expect(response.headers.get("location")).toBe(to);
  });

  it("consolida domínio e endereço antigo em um só 301 com a campanha", async () => {
    const response = await fetch(`${baseUrl}/canetas-emagrecedoras/?utm_source=teste&fbclid=abc`, {
      headers: { "x-forwarded-host": "www.felipebulhoes.com" },
      redirect: "manual",
    });
    expect(response.status).toBe(301);
    expect(response.headers.get("location")).toBe("https://felipebulhoes.com/guia-glp1?utm_source=teste&fbclid=abc");
  });

  it.each([
    ["//", "/"],
    ["///", "/"],
    ["//[", "/["],
    ["//sobre?gclid=abc", "/sobre?gclid=abc"],
    ["//sobre/", "/sobre"],
    ["//evil.com/x", "/evil.com/x"],
    ["/.//evil.com", "/evil.com"],
    ["//.//evil.com", "/evil.com"],
    ["/\\evil.com", "/evil.com"],
  ])("junta as barras iniciais de %s sem erro e sem sair do site", async (path, to) => {
    const { status, location } = await rawGet(path);
    expect(status).toBe(301);
    expect(location).toBe(to);
  });

  it("normaliza um endereço longo em uma passada só", async () => {
    const start = performance.now();
    expect((await rawGet(`/a${"/".repeat(15_000)}b`)).status).toBe(404);
    expect(performance.now() - start).toBeLessThan(500);
  });

  it("responde 400, e não 500, a um endereço impossível de interpretar", async () => {
    expect((await rawGet("http://a%zz/")).status).toBe(400);
  });

  it("redireciona o link curto /instagram antes do fallback da SPA", async () => {
    const response = await fetch(`${baseUrl}/instagram?utm_source=taggo`, { redirect: "manual" });

    expect(response.status).toBe(302);
    expect(response.headers.get("location")).toBe("https://www.instagram.com/drfelipebulhoes/");
  });

  it("responde 404 e noindex para uma rota pública desconhecida", async () => {
    const response = await fetch(`${baseUrl}/rota-que-nao-existe`);
    const html = await response.text();

    expect(response.status).toBe(404);
    expect(response.headers.get("x-robots-tag")).toBe("noindex, nofollow, noarchive, nosnippet");
    expect(html).toContain('name="robots" content="noindex, nofollow, noarchive, nosnippet"');
  });

  it("mantém uma ponte explícita para assets legados apenas durante staging", async () => {
    const response = await fetch(
      `${baseUrl}/manus-storage/logo-landscape-dr-felipe_cc84d4a3.svg`,
      { redirect: "manual" }
    );

    expect(response.status).toBe(302);
    expect(response.headers.get("location")).toBe(
      "https://felipebulhoes.com/manus-storage/logo-landscape-dr-felipe_cc84d4a3.svg"
    );
  });

  it("entrega mídia por um provedor privado quando o bucket do Cloud Storage estiver configurado", async () => {
    const privateServer = createServer(
      createPortablePublicApp({
        staticDirectory,
        assetProvider: async key => {
          if (key !== "imagem.webp") return null;
          return {
            contentType: "image/webp",
            cacheControl: "public, max-age=31536000, immutable",
            etag: '"imagem-versao-1"',
            size: 14,
            createReadStream: () => Readable.from(["mídia privada"]),
          };
        },
      })
    );

    await new Promise<void>(resolve => privateServer.listen(0, "127.0.0.1", resolve));
    const address = privateServer.address();
    if (!address || typeof address === "string") throw new Error("Servidor de mídia privada sem porta");

    try {
      const response = await fetch(`http://127.0.0.1:${address.port}/manus-storage/imagem.webp`, {
        redirect: "manual",
      });

      expect(response.status).toBe(200);
      expect(response.headers.get("content-type")).toBe("image/webp");
      expect(response.headers.get("cache-control")).toBe("public, max-age=31536000, immutable");
      expect(response.headers.get("etag")).toBe('"imagem-versao-1"');
      expect(response.headers.get("location")).toBeNull();
      expect(await response.text()).toBe("mídia privada");
    } finally {
      await new Promise<void>((resolve, reject) =>
        privateServer.close(error => (error ? reject(error) : resolve()))
      );
    }
  });

  it("não expõe APIs ou a área administrativa antes da substituição de autenticação", async () => {
    const admin = await fetch(`${baseUrl}/admin/social-preview`);
    const api = await fetch(`${baseUrl}/api/trpc/auth.me`);

    expect(admin.status).toBe(404);
    expect(admin.headers.get("x-robots-tag")).toBe("noindex, nofollow, noarchive, nosnippet");
    expect(api.status).toBe(503);
    expect(await api.json()).toEqual({ error: "API indisponível durante a migração" });
  });
});
