export const BLOG_SLUGS = [
  "importancia-saude-urologica-preventiva",
  "urologista-medico-do-homem-desde-jovem",
  "pedra-no-rim-o-que-fazer",
  "quando-procurar-urologista",
  "cirurgia-robotica-urologica",
  "urologista-campinas-quando-procurar",
  "vasectomia-campinas-guia-completo",
  "cirurgia-robotica-urologia-campinas",
  "incontinencia-urinaria-pos-prostatectomia",
  "psa-rastreamento-cancer-prostata-2026",
  "hiperplasia-prostatica-benigna-tratamentos-modernos",
  "ejaculacao-precoce-causas-e-tratamentos",
  "cancer-de-rim-sintomas-diagnostico-tratamento",
  "cancer-de-testiculo-sinais-e-autoexame",
  "fimose-em-adultos-e-criancas-tratamento",
  "prostatite-aguda-cronica-dor-pelvica",
  "estenose-de-uretra-sintomas-tratamento",
  "bexiga-hiperativa-urgencia-urinaria-tratamento",
  "ists-e-hpv-no-homem-prevencao-e-tratamento",
  "preenchimento-peniano-4-perguntas-antes-de-fazer",
] as const;

export const PUBLIC_STATIC_PATHS = [
  "/",
  "/blog",
  "/educativo/tratamentos-hpb",
  "/educativo/cirurgias-minimamente-invasivas",
  "/educativo/orientacoes-pos-operatorias",
  "/educativo/orientacoes-pre-operatorias",
  "/educativo/calculos-renais",
  "/educativo/hipogonadismo",
  "/educativo/sindrome-metabolica",
  "/educativo/procedimentos-andrologicos",
  "/educativo/disfuncao-eretil",
  "/educativo/exame-prostata",
  "/educativo/urodinamica",
  "/educativo/infeccao-urinaria",
  "/educativo/cancer-prostata",
  "/educativo/biopsia-prostata",
  "/educativo/vasectomia",
  "/educativo/litotripsia-laser",
  "/educativo/cirurgia-robotica",
  "/educativo/cancer-bexiga",
  "/educativo/tratamento-cancer-prostata",
  "/educativo/incontinencia-urinaria",
  "/educativo/infertilidade-masculina",
  "/educativo/doenca-peyronie",
  "/educativo/protese-peniana",
  "/educativo/varicocele",
  "/educativo/hiperplasia-prostatica",
  "/educativo/engrossamento-peniano",
  "/consultorios",
  "/contato",
  "/agendamento",
  "/consulta",
  "/sobre",
  "/local/campinas-day-hospital",
  "/local/cult-med-vila-olimpia",
  "/local/cemed-sao-luiz-campinas",
  "/primeira-consulta",
  "/guia-glp1",
  "/vasectomia-sem-bisturi",
  "/andrologia-performance-masculina",
  "/estetica-intima-masculina",
  "/preenchimento-peniano",
  "/preenchimento-peniano-sao-paulo",
  "/urologista-sao-paulo",
  "/urologista-campinas",
  "/disfuncao-eretil-campinas",
  "/saude-da-prostata",
  "/litotripsia-calculo-renal",
  "/cirurgia-robotica-urologia",
  "/avaliacao-urodinamica",
  "/uro-oncologia",
  "/privacidade",
  "/termos-de-uso",
] as const;

export const NOINDEX_STATIC_PATHS = [
  "/404",
  "/admin/files",
  "/admin/leads",
  "/admin/keywords",
  "/admin/social-preview",
  "/preview-paleta",
  "/preview-quiet-luxury",
  "/guia-google-business",
  "/instagram-carousel",
  "/agendar/doctoralia",
  "/agendar/whatsapp",
] as const;

const publicStaticPaths = new Set<string>(PUBLIC_STATIC_PATHS);
const noindexStaticPaths = new Set<string>(NOINDEX_STATIC_PATHS);
const blogPaths = new Set<string>(BLOG_SLUGS.map(slug => `/blog/${slug}`));

/** Tira as barras finais em uma passada só. */
export function stripTrailingSlashes(pathname: string): string {
  let end = pathname.length;
  while (end > 1 && pathname[end - 1] === "/") end -= 1;
  return pathname.slice(0, end);
}

export function normalizeSitePath(input: string): string {
  return stripTrailingSlashes(new URL(input || "/", "https://request.invalid").pathname);
}

export function isPrototypePath(input: string): boolean {
  const pathname = normalizeSitePath(input);
  return pathname === "/prototipo-jornada-paciente" || pathname.startsWith("/prototipo-jornada-paciente/");
}

export function isKnownSitePath(input: string): boolean {
  const pathname = normalizeSitePath(input);
  return publicStaticPaths.has(pathname) || noindexStaticPaths.has(pathname) || blogPaths.has(pathname) || isPrototypePath(pathname);
}

export function isIndexableSitePath(input: string): boolean {
  const pathname = normalizeSitePath(input);
  return publicStaticPaths.has(pathname) || blogPaths.has(pathname);
}
