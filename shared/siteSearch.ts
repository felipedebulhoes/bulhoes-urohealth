/**
 * Busca interna do site: índice das páginas públicas e pontuação simples,
 * sem serviço externo. O registro do uso guarda só o código do assunto
 * (AR-xx, ver topicCodes.ts) e, quando nada foi encontrado, o termo limpo.
 */
import { getPageMetadata } from "./pageMetadata";
import { BLOG_SLUGS, PUBLIC_STATIC_PATHS, isIndexableSitePath } from "./siteRoutes";
import { topicForPath } from "./topicCodes";

export interface SearchEntry {
  path: string;
  title: string;
  description: string;
  code: string;
}

export interface SearchResult extends SearchEntry {
  score: number;
}

/** Palavras do dia a dia levadas ao termo que aparece nas páginas. */
const SYNONYMS: Record<string, string[]> = {
  brochar: ["disfuncao", "eretil", "erecao"],
  broxar: ["disfuncao", "eretil", "erecao"],
  brocha: ["disfuncao", "eretil", "erecao"],
  impotencia: ["disfuncao", "eretil"],
  erecao: ["disfuncao", "eretil"],
  gozar: ["ejaculacao"],
  gozo: ["ejaculacao"],
  precoce: ["ejaculacao"],
  pedra: ["calculo", "renal", "litotripsia"],
  pedras: ["calculo", "renal", "litotripsia"],
  rim: ["calculo", "renal"],
  engrossar: ["engrossamento", "preenchimento"],
  engrossamento: ["preenchimento"],
  grossura: ["engrossamento", "preenchimento"],
  espessura: ["engrossamento", "preenchimento"],
  aumentar: ["engrossamento", "preenchimento", "aumento"],
  harmonizacao: ["estetica", "preenchimento"],
  hialuronico: ["preenchimento", "engrossamento"],
  botox: ["estetica", "toxina"],
  toxina: ["estetica"],
  saco: ["escroto", "varicocele", "escrotoplastia"],
  testosterona: ["hipogonadismo"],
  hormonio: ["hipogonadismo", "testosterona"],
  libido: ["hipogonadismo", "andrologia"],
  xixi: ["urina", "urinaria", "incontinencia"],
  urinar: ["urinaria", "incontinencia", "prostata"],
  escape: ["incontinencia"],
  psa: ["prostata", "exame"],
  toque: ["prostata", "exame"],
  filho: ["vasectomia", "infertilidade"],
  filhos: ["vasectomia", "infertilidade"],
  engravidar: ["infertilidade"],
  fertilidade: ["infertilidade"],
  curvatura: ["peyronie"],
  torto: ["peyronie"],
  pele: ["fimose", "postectomia"],
  circuncisao: ["fimose", "postectomia"],
  emagrecer: ["glp1", "metabolica"],
  ozempic: ["glp1"],
  mounjaro: ["glp1"],
  canetas: ["glp1"],
  robo: ["robotica"],
  robotica: ["cirurgia"],
  valor: ["consulta", "valor"],
  preco: ["consulta", "valor"],
  custa: ["consulta", "valor"],
  convenio: ["consulta", "reembolso"],
  endereco: ["consultorios", "local"],
  onde: ["consultorios", "local"],
  campinas: ["campinas"],
  paulista: ["paulista"],
  pinheiros: ["pinheiros"],
};

/** Termos que não ajudam a achar a página. */
const STOPWORDS = new Set([
  "a", "o", "as", "os", "de", "da", "do", "das", "dos", "e", "em", "no", "na", "nos", "nas",
  "um", "uma", "para", "pra", "por", "com", "sem", "que", "qual", "quais", "como", "meu", "minha",
  "se", "ou", "ao", "eu", "tem", "ter", "dr", "felipe", "bulhoes", "urologista", "sobre",
]);

export function normalizeSearchText(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokens(query: string): string[] {
  return normalizeSearchText(query)
    .split(/[\s-]+/)
    .filter((t) => t.length >= 2 && !STOPWORDS.has(t));
}

let cachedIndex: SearchEntry[] | null = null;

export function getSearchIndex(): SearchEntry[] {
  if (cachedIndex) return cachedIndex;
  const paths = [
    ...PUBLIC_STATIC_PATHS.filter((p) => isIndexableSitePath(p)),
    ...BLOG_SLUGS.map((slug) => `/blog/${slug}`),
  ];
  const seen = new Set<string>();
  cachedIndex = paths
    .filter((p) => (seen.has(p) ? false : (seen.add(p), true)))
    .map((path) => {
      const meta = getPageMetadata(path);
      return {
        path,
        title: meta.title.replace(/\s*\|\s*Dr\. Felipe de Bulhões.*$/, ""),
        description: meta.description,
        code: topicForPath(path).code,
      };
    });
  return cachedIndex;
}

export function searchSite(query: string, limit = 8): SearchResult[] {
  const base = tokens(query);
  if (!base.length) return [];
  const expanded = new Map<string, number>();
  for (const t of base) {
    expanded.set(t, 1);
    for (const syn of SYNONYMS[t] ?? []) if (!expanded.has(syn)) expanded.set(syn, 0.8);
  }

  // Compara pelo começo de cada palavra ("prost" acha "próstata"; "rim" não acha "primeira").
  const words = (text: string) => normalizeSearchText(text).split(/[\s-]+/);
  const has = (list: string[], term: string) => list.some((w) => w.startsWith(term));

  const results: SearchResult[] = [];
  for (const entry of getSearchIndex()) {
    const title = words(entry.title);
    const path = words(entry.path.replace(/\//g, " "));
    const description = words(entry.description);
    let score = 0;
    let matchedBase = 0;
    for (const t of base) {
      const variants = [t, ...(SYNONYMS[t] ?? [])];
      if (variants.some((v) => has(title, v) || has(path, v) || has(description, v))) matchedBase++;
    }
    if (!matchedBase) continue;
    for (const [term, weight] of Array.from(expanded)) {
      if (has(title, term)) score += 3 * weight;
      if (has(path, term)) score += 2 * weight;
      if (has(description, term)) score += 1 * weight;
    }
    // Páginas que respondem a todas as palavras da busca sobem.
    score *= matchedBase / base.length;
    // Páginas principais antes do blog quando o resto empata.
    if (!entry.path.startsWith("/blog/")) score += 0.25;
    results.push({ ...entry, score });
  }
  return results.sort((a, b) => b.score - a.score).slice(0, limit);
}

/**
 * Termo que pode ir ao registro quando a busca não achou nada: só letras e
 * espaços, até 4 palavras e 40 caracteres. Número, e-mail ou texto longo não
 * é registrado, para não guardar telefone, nome completo ou relato pessoal.
 */
export function loggableSearchTerm(query: string): string | null {
  const clean = normalizeSearchText(query);
  if (!clean || clean.length > 40) return null;
  if (/[0-9@]/.test(query)) return null;
  if (!/^[a-z\s-]+$/.test(clean)) return null;
  if (clean.split(" ").length > 4) return null;
  return clean;
}
