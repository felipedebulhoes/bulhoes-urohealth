/**
 * Lista fechada de palavras que a busca interna pode registrar.
 *
 * Só sai do navegador (e só fica no log) palavra que está aqui. Nome, telefone,
 * e-mail, número e frase descritiva viram apenas uma contagem de "outros termos",
 * porque não estão na lista. Assim dá para saber o que as pessoas procuram
 * (inclusive assuntos que o site ainda não tem) sem guardar texto livre.
 *
 * Para acrescentar um assunto novo, inclua a palavra sem acento e no singular.
 */
import { SYNONYMS, normalizeSearchText } from "./siteSearch";

export type SearchIntent = "preco" | "local" | "agendar" | "procedimento" | "informacao";

/** Palavras que mostram a fase de decisão de quem busca. A primeira que aparecer vence, nesta ordem. */
const INTENT_WORDS: Record<Exclude<SearchIntent, "informacao">, string[]> = {
  preco: [
    "valor", "preco", "custa", "custo", "quanto", "convenio", "plano", "reembolso", "parcela",
    "parcelar", "parcelamento", "pix", "cartao", "particular", "unimed", "bradesco", "amil", "sulamerica",
  ],
  agendar: [
    "agendar", "agenda", "agendamento", "marcar", "consulta", "horario", "vaga", "disponibilidade",
    "retorno", "avaliacao", "urgente", "urgencia", "hoje", "amanha", "whatsapp", "telefone", "contato",
  ],
  local: [
    "onde", "endereco", "local", "consultorio", "clinica", "hospital", "campinas", "paulista", "pinheiros",
    "cambui", "vila", "olimpia", "itaim", "rocio", "cult", "sao", "paulo", "sp", "teleconsulta", "online", "distancia", "video", "estacionamento",
  ],
  procedimento: [
    "cirurgia", "procedimento", "operar", "operacao", "tratamento", "recuperacao", "anestesia",
    "internacao", "pos", "pre", "risco", "resultado", "duracao", "dor", "cicatriz",
  ],
};

/**
 * Assuntos de urologia e andrologia, com e sem página no site. Os que não têm
 * página mostram o conteúdo que falta.
 */
const TOPIC_WORDS = [
  // corpo e queixas, em palavras do dia a dia
  "penis", "pinto", "glande", "prepucio", "freio", "saco", "escroto", "bola", "bolas", "testiculo",
  "epididimo", "cordao", "virilha", "rim", "rins", "bexiga", "uretra", "prostata", "urina", "xixi",
  "sangue", "hematuria", "ardor", "ardencia", "queimacao", "corrimento", "ferida", "verruga", "caroco",
  "nodulo", "inchaco", "dor", "colica", "lombar", "costas", "febre", "jato", "fraco", "gotejamento",
  "noite", "noctúria", "nocturia", "levantar", "escape", "perda", "urgencia", "vontade", "pingando",
  // sexualidade e fertilidade
  "erecao", "eretil", "disfuncao", "impotencia", "brochar", "broxar", "brocha", "ejaculacao", "precoce",
  "retardada", "gozar", "gozo", "orgasmo", "libido", "desejo", "tesao", "performance", "sexual", "sexo",
  "fertilidade", "infertilidade", "espermograma", "esperma", "semen", "espermatozoide", "gravidez",
  "engravidar", "filho", "filhos", "reversao", "vasectomia", "bisturi",
  // estética íntima
  "engrossar", "engrossamento", "grossura", "espessura", "preenchimento", "aumento", "aumentar", "tamanho",
  "comprimento", "alongamento", "estetica", "intima", "harmonizacao", "hialuronico", "acido", "botox",
  "toxina", "escrotoplastia", "lifting", "flacidez", "curvatura", "torto", "peyronie", "fimose",
  "postectomia", "circuncisao", "frenuloplastia", "protese", "implante",
  // hormônios e metabolismo
  "testosterona", "hormonio", "hormonal", "reposicao", "hipogonadismo", "andropausa", "cansaco",
  "emagrecer", "obesidade", "peso", "diabetes", "glp1", "ozempic", "mounjaro", "wegovy", "tirzepatida",
  "semaglutida", "caneta", "canetas", "metabolica",
  // doenças e exames
  "calculo", "calculos", "pedra", "pedras", "renal", "litotripsia", "laser", "cateter", "duplo",
  "hpb", "hiperplasia", "aumentada", "prostatite", "psa", "toque", "biopsia", "ressonancia", "exame",
  "exames", "ultrassom", "cancer", "tumor", "oncologia", "nodulos", "cisto", "hidrocele", "varicocele",
  "torcao", "epididimite", "orquite", "hernia", "infeccao", "urinaria", "cistite", "ist", "dst", "hpv",
  "sifilis", "gonorreia", "clamidia", "herpes", "incontinencia", "hiperativa", "urodinamica",
  "fluxometria", "estenose", "robotica", "robo", "minimamente", "invasiva", "laparoscopia", "check",
  "checkup", "preventivo", "rotina", "novembro", "azul", "urologista", "andrologista",
];

/**
 * Palavras dos endereços do site, escritas à mão (e não tiradas dos endereços)
 * para não entrar nome de pessoa nem palavra solta como "da" ou "luiz".
 */
const SITE_WORDS = [
  "andrologia", "andrologico", "biopsia", "masculina", "masculino", "peniano", "peniana", "prostatica",
  "metabolica", "sindrome", "operatoria", "orientacao", "uro", "urologia", "renais", "doenca",
  "tratamento", "saude", "doctoralia", "minimamente", "invasiva",
];

const VOCABULARY: ReadonlySet<string> = new Set(
  [
    ...TOPIC_WORDS,
    ...SITE_WORDS,
    ...Object.values(INTENT_WORDS).flat(),
    ...Object.keys(SYNONYMS),
    ...Object.values(SYNONYMS).flat(),
  ]
    .map((w) => normalizeSearchText(w))
    // Só palavras de letras com 2+ caracteres: nunca número, nunca pedaço de e-mail.
    .filter((w) => /^[a-z][a-z0-9]{1,}$/.test(w) && !/^\d+$/.test(w)),
);

const INTENT_ORDER: Exclude<SearchIntent, "informacao">[] = ["preco", "agendar", "local", "procedimento"];
const INTENT_SETS = Object.fromEntries(
  INTENT_ORDER.map((k) => [k, new Set(INTENT_WORDS[k])]),
) as Record<Exclude<SearchIntent, "informacao">, Set<string>>;

export const MAX_LOGGED_TERMS = 5;
export const SEARCH_INTENTS: readonly SearchIntent[] = [...INTENT_ORDER, "informacao"];

export function isVocabularyWord(word: string): boolean {
  return VOCABULARY.has(word);
}

/** Leva a palavra à forma da lista ("pedras" -> "pedra"). */
function toVocabulary(word: string): string | null {
  // Singular primeiro, para "pedras" e "pedra" somarem juntas.
  if (word.endsWith("s") && VOCABULARY.has(word.slice(0, -1))) return word.slice(0, -1);
  return VOCABULARY.has(word) ? word : null;
}

export interface SearchSignal {
  /** Palavras da lista, sem repetir, no máximo 5. */
  termos: string[];
  /** Quantas palavras ficaram de fora (não estão na lista). */
  outros: number;
  intencao: SearchIntent;
}

/** O que pode sair do navegador sobre uma busca. Nunca devolve palavra fora da lista. */
export function searchSignal(query: string): SearchSignal {
  const words = normalizeSearchText(query).split(/[\s-]+/).filter(Boolean);
  const termos: string[] = [];
  let outros = 0;
  for (const w of words) {
    const v = toVocabulary(w);
    if (!v) {
      // Palavras comuns curtas ("de", "no") não contam como termo perdido.
      if (w.length > 2) outros++;
      continue;
    }
    if (!termos.includes(v) && termos.length < MAX_LOGGED_TERMS) termos.push(v);
  }
  return { termos, outros, intencao: intentOf(termos) };
}

export function intentOf(termos: string[]): SearchIntent {
  for (const k of INTENT_ORDER) if (termos.some((t) => INTENT_SETS[k].has(t))) return k;
  return "informacao";
}

/** A busca cita um assunto clínico, e não só preço, agenda ou local? ("preço" não; "preço vasectomia" sim.) */
export function hasClinicalTerm(query: string): boolean {
  return searchSignal(query).termos.some((t) => !INTENT_ORDER.some((k) => INTENT_SETS[k].has(t)));
}

/** Filtro do servidor: aceita só palavras da lista, mesmo que o pedido venha montado à mão. */
export function sanitizeTerms(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const out: string[] = [];
  for (const item of value) {
    if (typeof item !== "string" || item.length > 30) continue;
    const v = toVocabulary(normalizeSearchText(item));
    if (v && !out.includes(v)) out.push(v);
    if (out.length >= MAX_LOGGED_TERMS) break;
  }
  return out;
}
