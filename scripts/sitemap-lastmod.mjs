// Atualiza o <lastmod> de páginas do sitemap quando o texto visível delas muda.
// Uso: `node scripts/sitemap-lastmod.mjs 2026-12-23 /sobre /consulta`
// A data nunca volta para trás. O build roda sem o git (Docker), por isso a
// data fica gravada no arquivo e é trocada à mão, só nas páginas alteradas.
import { readFileSync, writeFileSync } from "node:fs";

const SITE = "https://felipebulhoes.com";
const file = new URL("../client/public/sitemap.xml", import.meta.url);
const [date, ...paths] = process.argv.slice(2);

if (!/^\d{4}-\d{2}-\d{2}$/.test(date ?? "") || paths.length === 0) {
  console.error("Uso: node scripts/sitemap-lastmod.mjs AAAA-MM-DD /rota [/outra-rota ...]");
  process.exit(1);
}

let sitemap = readFileSync(file, "utf8");
let failed = false;

for (const input of paths) {
  const path = input.replace(SITE, "").replace(/\/+$/, "") || "/";
  const loc = `<loc>${SITE}${path}</loc>`;
  const start = sitemap.indexOf(loc);
  const match = start < 0 ? null : /<lastmod>([^<]+)<\/lastmod>/.exec(sitemap.slice(start, sitemap.indexOf("</url>", start)));
  if (!match) {
    console.error(`${path}: não está no sitemap.`);
    failed = true;
    continue;
  }
  if (match[1] >= date) {
    console.log(`${path}: mantido em ${match[1]}.`);
    continue;
  }
  const at = start + match.index;
  sitemap = `${sitemap.slice(0, at)}<lastmod>${date}</lastmod>${sitemap.slice(at + match[0].length)}`;
  console.log(`${path}: ${match[1]} -> ${date}`);
}

writeFileSync(file, sitemap);
process.exit(failed ? 1 : 0);
