/**
 * Códigos discretos de assunto ("Ref: AR-xx") que vão no fim de toda mensagem
 * pronta de WhatsApp do site.
 *
 * Para quê: a Bianca e o Gabriel sabem o assunto que a pessoa estava lendo sem
 * perguntar de novo e sem que o tema apareça escrito na tela do celular dela.
 *
 * Esta tabela é a fonte única. A legenda da Bianca
 * (brand_kit/LEGENDA-CODIGOS-WHATSAPP.md) e as regras do Gabriel
 * (assistente-kommo/regras.py) copiam daqui: código novo entra nos três juntos.
 *
 * Os códigos são neutros de propósito. Nunca viram nome de evento, público ou
 * conversão na Meta com o tema por extenso (regra de dados de saúde da Meta).
 */
export interface TopicCode {
  code: string;
  /** Assunto, em palavras, para a legenda da equipe. */
  tema: string;
  /** Trechos do endereço da página que levam a este código. */
  patterns: string[];
}

/** A ordem importa: o primeiro que combinar vence (câncer antes de próstata, etc.). */
export const TOPIC_CODES: TopicCode[] = [
  { code: "AR-01", tema: "Preenchimento peniano (engrossamento com ácido hialurônico)", patterns: ["preenchimento-peniano", "engrossamento"] },
  { code: "AR-02", tema: "Estética íntima (botox peniano, postectomia, escrotoplastia, curvatura)", patterns: ["estetica-intima", "peyronie", "fimose", "procedimentos-andrologicos"] },
  { code: "AR-07", tema: "Urodinâmica, incontinência e bexiga", patterns: ["urodinamica", "incontinencia", "bexiga-hiperativa", "estenose-de-uretra"] },
  { code: "AR-09", tema: "Câncer urológico (próstata, bexiga, rim, testículo)", patterns: ["cancer", "uro-oncologia"] },
  { code: "AR-08", tema: "Cirurgia robótica e minimamente invasiva", patterns: ["cirurgia-robotica", "minimamente-invasivas"] },
  { code: "AR-03", tema: "Saúde sexual e hormônios (ereção, ejaculação, testosterona, prótese)", patterns: ["andrologia", "disfuncao-eretil", "ejaculacao", "hipogonadismo", "protese-peniana"] },
  { code: "AR-04", tema: "Vasectomia", patterns: ["vasectomia"] },
  { code: "AR-10", tema: "Fertilidade e varicocele", patterns: ["infertilidade", "varicocele"] },
  { code: "AR-05", tema: "Próstata (PSA, aumento, biópsia, prostatite)", patterns: ["prostata", "prostatite", "hpb", "hiperplasia", "psa"] },
  { code: "AR-06", tema: "Cálculo renal (pedra no rim)", patterns: ["calculo", "litotripsia", "pedra-no-rim"] },
  { code: "AR-11", tema: "Infecção urinária e ISTs", patterns: ["infeccao-urinaria", "ists"] },
  { code: "AR-12", tema: "Metabolismo e canetas GLP-1", patterns: ["glp1", "sindrome-metabolica"] },
  { code: "AR-13", tema: "Paciente com cirurgia marcada ou já operado (pré e pós-operatório)", patterns: ["orientacoes-pos-operatorias", "orientacoes-pre-operatorias"] },
];

/** Página geral (início, sobre, contato, locais, consulta): sem assunto definido. */
export const GENERAL_TOPIC: TopicCode = { code: "AR-00", tema: "Geral: a página não indica um assunto", patterns: [] };

export function topicForPath(path: string): TopicCode {
  const p = path.toLowerCase();
  return TOPIC_CODES.find((t) => t.patterns.some((pattern) => p.includes(pattern))) ?? GENERAL_TOPIC;
}

/**
 * Acrescenta "(Ref: AR-xx · ORIGEM)" ao fim da mensagem (ORIGEM é opcional; ver
 * shared/trafficOrigin.ts). Se a mensagem já traz o código do assunto, só encaixa a origem.
 * `paths` pode trazer vários candidatos separados por espaço, em ordem de prioridade
 * (página aberta, origem do botão, última página escolhida na busca): vale o primeiro
 * que indicar um assunto.
 */
export function withTopicRef(message: string, paths: string, origin?: string): string {
  if (/\bAR-\d{2}\b/.test(message)) {
    // Já tem o assunto: só acrescenta a origem dentro do mesmo parêntese, uma vez.
    if (!origin || /\(Ref:[^)]*·[^)]*\)/.test(message)) return message;
    return message.replace(/(\(Ref:[^)]*\bAR-\d{2})\)/, `$1 · ${origin})`);
  }
  const topic =
    paths
      .split(/\s+/)
      .filter(Boolean)
      .map((p) => topicForPath(p))
      .find((t) => t.code !== GENERAL_TOPIC.code) ?? GENERAL_TOPIC;
  return `${message} (Ref: ${topic.code}${origin ? ` · ${origin}` : ""})`;
}
