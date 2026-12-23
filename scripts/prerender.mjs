// Gera o conteúdo HTML de cada página pública depois do build.
// Se alguma rota indexável falhar, o build falha e a versão anterior continua no ar.
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { stripInterfaceLines } from "./llms-text.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const output = resolve(root, "dist/prerender");
const ssrDirectory = resolve(root, "dist/ssr");
const MIN_TEXT_LENGTH = 300;

const { prerenderPaths, renderRoute } = await import(
  pathToFileURL(resolve(ssrDirectory, "entry-prerender.js")).href
);

const textLength = html =>
  html
    .replace(/<(script|style)[\s\S]*?<\/\1>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim().length;

// Texto corrido de uma página, para o llms-full.txt lido pelas IAs.
const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: "\"", nbsp: " " };
const plainText = html =>
  html
    .replace(/<(h[1-6])([^>]*)>\s*<button[^>]*>([\s\S]*?)<\/button>\s*<\/\1>/g, "<$1$2>$3</$1>")
    // Pergunta de FAQ em botão (sanfona): vira título, para a resposta não ficar solta.
    .replace(/<button[^>]*aria-controls="[^"]*"[^>]*>([\s\S]*?)<\/button>/g, "<h3>$1</h3>")
    .replace(/<(caption|thead)[\s\S]*?<\/\1>/g, " ")
    .replace(/<(script|style|svg|header|nav|footer|button)[\s\S]*?<\/\1>/g, " ")
    .replace(/<h([1-3])[^>]*>/g, (_m, level) => `\n\n${"#".repeat(Number(level) + 1)} `)
    .replace(/<li[^>]*>/g, "\n- ")
    .replace(/<\/(p|h[1-6]|li|div|section|tr|th|td)>|<br\s*\/?>/g, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x([0-9a-f]+);/gi, (_m, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_m, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&(amp|lt|gt|quot|nbsp);/g, (_m, name) => ENTITIES[name])
    .replace(/[ \t]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/^-$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

const sitemap = await readFile(resolve(root, "client/public/sitemap.xml"), "utf8");
const SITE = "https://felipebulhoes.com";
const sitemapPaths = new Set(
  [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url.replace(SITE, "").replace(/\/$/, "") || "/")
);
const llmsSections = [];

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });

const failures = [];
for (const path of prerenderPaths) {
  try {
    const { html, jsonLd, errors } = await renderRoute(path);
    const problems = [...errors];
    if (!/<h1[\s>]/.test(html)) problems.push("sem <h1>");
    if (html.includes("route-fallback") || html.includes("<template id=\"B:")) problems.push("Suspense não resolvido");
    if (textLength(html) < MIN_TEXT_LENGTH) problems.push(`texto curto (${textLength(html)})`);
    if (problems.length > 0) {
      failures.push({ path, problems });
      continue;
    }
    const key = path === "/" ? "index" : path.slice(1).replaceAll("/", "__");
    await writeFile(resolve(output, `${key}.json`), JSON.stringify({ html, jsonLd }));
    if (sitemapPaths.has(path)) llmsSections.push(`---\n\nURL: ${SITE}${path === "/" ? "/" : path}\n\n${stripInterfaceLines(plainText(html))}`);
  } catch (error) {
    failures.push({ path, problems: [error instanceof Error ? error.stack ?? error.message : String(error)] });
  }
}

await rm(ssrDirectory, { recursive: true, force: true });

if (failures.length > 0) {
  for (const { path, problems } of failures) {
    console.error(`Falha ao pré-renderizar ${path}:\n  ${problems.map(item => item.slice(0, 600)).join("\n  ")}`);
  }
  console.error(`${failures.length} de ${prerenderPaths.length} rotas falharam.`);
  process.exit(1);
}

const llmsHeader = [
  "# Dr. Felipe de Bulhões — Urologista (texto completo do site)",
  "",
  "> Dr. Felipe de Bulhões Ojeda, urologista. CRM-SP 202291, RQE 146538 (Urologia), RQE 114019 (Cirurgia Geral). Locais: CULT Clinic Vila Olímpia (Rua do Rocio, 199, conjunto 81, 8º andar, Vila Olímpia, São Paulo; segundas e quartas, 14h às 20h; particular), Campinas Day Hospital (Av. Benjamin Constant, 1991, Cambuí, Campinas; particular), CEMED - Rede D'Or - Hospital e Maternidade São Luiz Campinas (Av. Andrade Neves, 863, Centro, Campinas) e teleconsulta para todo o Brasil. Conteúdo educativo; não substitui a consulta médica.",
  "",
  `Índice resumido: ${SITE}/llms.txt`,
  `Gerado em: ${new Date().toISOString().slice(0, 10)}`,
  "",
].join("\n");
await writeFile(resolve(root, "dist/public/llms-full.txt"), `${llmsHeader}\n${llmsSections.join("\n\n")}\n`);

console.log(`${prerenderPaths.length} rotas pré-renderizadas em dist/prerender; llms-full.txt com ${llmsSections.length} páginas.`);
process.exit(0);
