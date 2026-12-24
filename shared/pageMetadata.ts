import { isIndexableSitePath, normalizeSitePath } from "./siteRoutes";

export const SITE_ORIGIN = "https://felipebulhoes.com";
export const SITE_NAME = "Dr. Felipe de Bulhões | Urologista";
const OG_IMAGE_HOME = `${SITE_ORIGIN}/manus-storage/og-banner-homepage-marrom-neutro_0212adec.png`;
const OG_IMAGE_VASECTOMIA = `${SITE_ORIGIN}/manus-storage/og-banner-vasectomia-marrom-neutro_a6c66d72.png`;
const OG_IMAGE_ANDROLOGIA = `${SITE_ORIGIN}/manus-storage/og-banner-andrologia-marrom-neutro_22695a0b.png`;
const OG_IMAGE_ESTETICA_INTIMA = `${SITE_ORIGIN}/manus-storage/og-banner-estetica-intima-marrom-neutro_2f27a7fa.png`;
export const DEFAULT_OG_IMAGE =
  OG_IMAGE_HOME;

export interface PageMetadata {
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  type: "website" | "article";
  breadcrumb: string;
}

export interface SiteBreadcrumb {
  name: string;
  url: string;
}

export interface SocialPreviewData {
  pathname: string;
  canonicalUrl: string;
  metadata: PageMetadata;
}

const DEFAULT_METADATA: PageMetadata = {
  title: "Dr. Felipe de Bulhões | Urologista em São Paulo e Campinas",
  description:
    "Urologista em São Paulo e Campinas. Conteúdo educativo, atendimento particular e informações para agendamento de consulta.",
  image: DEFAULT_OG_IMAGE,
  imageAlt: "Dr. Felipe de Bulhões — Urologista em São Paulo e Campinas",
  type: "website",
  breadcrumb: "Início",
};

const ROUTE_METADATA: Record<string, PageMetadata> = {
  "/": DEFAULT_METADATA,
  "/blog": {
    title: "Blog de Urologia | Dr. Felipe de Bulhões",
    description:
      "Artigos sobre urologia, saúde do homem, prevenção e tratamentos, escritos em linguagem clara e baseados em evidências.",
    image: DEFAULT_OG_IMAGE,
    imageAlt: "Blog de Urologia do Dr. Felipe de Bulhões",
    type: "website",
    breadcrumb: "Blog",
  },
  "/sobre": {
    title: "Sobre o Dr. Felipe de Bulhões | Urologista",
    description:
      "Conheça a formação, as áreas de atuação e os locais de atendimento do Dr. Felipe de Bulhões, urologista em São Paulo e Campinas.",
    image: DEFAULT_OG_IMAGE,
    imageAlt: "Dr. Felipe de Bulhões, urologista",
    type: "website",
    breadcrumb: "Sobre o Dr. Felipe",
  },
  "/consultorios": {
    title: "Consultórios e Locais de Atendimento | Dr. Felipe de Bulhões",
    description:
      "Conheça os locais de atendimento do Dr. Felipe de Bulhões em São Paulo e Campinas, além das opções de teleconsulta.",
    image: DEFAULT_OG_IMAGE,
    imageAlt: "Locais de atendimento do Dr. Felipe de Bulhões",
    type: "website",
    breadcrumb: "Consultórios",
  },
  "/contato": {
    title: "Contato | Dr. Felipe de Bulhões — Urologista",
    description:
      "Canais de contato, telefones, WhatsApp e endereços para informações administrativas e agendamento de consulta urológica.",
    image: DEFAULT_OG_IMAGE,
    imageAlt: "Canais de contato do Dr. Felipe de Bulhões",
    type: "website",
    breadcrumb: "Contato",
  },
  "/agendamento": {
    title: "Agendar Consulta | Dr. Felipe de Bulhões — Urologista",
    description:
      "Agende uma consulta urológica com o Dr. Felipe de Bulhões em São Paulo, Campinas ou por teleconsulta.",
    image: DEFAULT_OG_IMAGE,
    imageAlt: "Agendamento de consulta com o Dr. Felipe de Bulhões",
    type: "website",
    breadcrumb: "Agendamento",
  },
  "/consulta": {
    title: "Consulta com urologista particular: valor e reserva",
    description:
      "Consulta particular com urologista em São Paulo e Campinas: R$ 1.000, presencial ou teleconsulta, retorno em até 30 dias incluso. Reserve com sinal de R$ 300.",
    image: DEFAULT_OG_IMAGE,
    imageAlt: "Valor e reserva da consulta com o Dr. Felipe de Bulhões",
    type: "website",
    breadcrumb: "Consulta",
  },
  "/primeira-consulta": {
    title: "Primeira Consulta Urológica | Dr. Felipe de Bulhões",
    description:
      "Guia para a primeira consulta urológica: como se preparar, o que levar e o que esperar do atendimento.",
    image: DEFAULT_OG_IMAGE,
    imageAlt: "Guia para a primeira consulta urológica",
    type: "website",
    breadcrumb: "Primeira consulta",
  },
  "/guia-glp1": {
    title: "Guia das Canetas GLP-1 | Dr. Felipe de Bulhões",
    description:
      "Entenda, de forma educativa, a relação entre medicamentos GLP-1, peso, saúde metabólica, testosterona e fertilidade masculina.",
    image: DEFAULT_OG_IMAGE,
    imageAlt: "Guia educativo sobre canetas GLP-1 e saúde masculina",
    type: "website",
    breadcrumb: "Guia GLP-1",
  },
  "/privacidade": {
    title: "Política de Privacidade | Dr. Felipe de Bulhões",
    description:
      "Política de Privacidade e Proteção de Dados do site do Dr. Felipe de Bulhões, em conformidade com a LGPD.",
    image: DEFAULT_OG_IMAGE,
    imageAlt: "Política de Privacidade do site do Dr. Felipe de Bulhões",
    type: "website",
    breadcrumb: "Política de Privacidade",
  },
  "/termos-de-uso": {
    title: "Termos de Uso | Dr. Felipe de Bulhões",
    description:
      "Termos de Uso do site e dos canais do Dr. Felipe de Bulhões: conteúdo educativo, agendamento, uso permitido e aplicativo de publicação nas redes.",
    image: DEFAULT_OG_IMAGE,
    imageAlt: "Termos de Uso do site do Dr. Felipe de Bulhões",
    type: "website",
    breadcrumb: "Termos de Uso",
  },
  "/vasectomia-sem-bisturi": {
    title: "Vasectomia sem bisturi (sem corte) em SP e Campinas",
    description:
      "Vasectomia sem bisturi, sem corte: micropunção sob anestesia local, 20 a 30 minutos, recuperação e espermograma de controle. Em São Paulo e Campinas.",
    image: OG_IMAGE_VASECTOMIA,
    imageAlt: "Vasectomia sem bisturi — Dr. Felipe de Bulhões",
    type: "website",
    breadcrumb: "Vasectomia sem bisturi",
  },
  "/andrologia-performance-masculina": {
    title: "Andrologia em São Paulo e Campinas | Dr. Felipe de Bulhões",
    description:
      "Procura andrologista em São Paulo? Urologista com atendimento em andrologia na Vila Olímpia (SP) e em Campinas: testosterona, fertilidade e disfunção erétil.",
    image: OG_IMAGE_ANDROLOGIA,
    imageAlt: "Andrologia e saúde masculina — Dr. Felipe de Bulhões",
    type: "website",
    breadcrumb: "Andrologia e performance masculina",
  },
  "/estetica-intima-masculina": {
    title: "Botox Peniano e Estética Íntima em SP | Dr. Felipe de Bulhões",
    description:
      "O botox peniano (toxina botulínica) reduz a retração do pênis em repouso e não engrossa. Também preenchimento e escrotoplastia, em São Paulo e Campinas.",
    image: OG_IMAGE_ESTETICA_INTIMA,
    imageAlt: "Estética íntima masculina e botox peniano — Dr. Felipe de Bulhões",
    type: "website",
    breadcrumb: "Estética íntima masculina",
  },
  "/preenchimento-peniano": {
    title: "Preenchimento peniano: avaliação, técnica e cuidados",
    description:
      "Preenchimento peniano com ácido hialurônico realizado por urologista em São Paulo e Campinas. Procedimento ambulatorial sem cortes, reversível e com sigilo.",
    image: OG_IMAGE_ESTETICA_INTIMA,
    imageAlt: "Preenchimento peniano com ácido hialurônico — Dr. Felipe de Bulhões",
    type: "website",
    breadcrumb: "Preenchimento peniano",
  },
  "/urologista-sao-paulo": {
    title: "Urologista em São Paulo: Vila Olímpia | Particular",
    description:
      "Dr. Felipe de Bulhões, urologista particular em São Paulo, na Vila Olímpia (Rua do Rocio, 199). Consulta de cerca de 1 hora, retorno incluso e teleconsulta.",
    image: DEFAULT_OG_IMAGE,
    imageAlt: "Dr. Felipe de Bulhões, urologista em São Paulo",
    type: "website",
    breadcrumb: "Urologista em São Paulo",
  },
  "/urologista-campinas": {
    title: "Urologista em Campinas: consulta no Cambuí e no Centro",
    description:
      "Dr. Felipe de Bulhões, urologista em Campinas: Campinas Day Hospital (Cambuí) e CEMED São Luiz (Centro), às sextas. Consulta de cerca de 1 hora e teleconsulta.",
    image: DEFAULT_OG_IMAGE,
    imageAlt: "Dr. Felipe de Bulhões, urologista em Campinas",
    type: "website",
    breadcrumb: "Urologista em Campinas",
  },
  "/disfuncao-eretil-campinas": {
    title: "Disfunção erétil em Campinas: urologista no Cambuí",
    description:
      "Tratamento da disfunção erétil em Campinas com o urologista Dr. Felipe de Bulhões, no Campinas Day Hospital (Cambuí). Consulta particular e sigilosa.",
    image: DEFAULT_OG_IMAGE,
    imageAlt: "Dr. Felipe de Bulhões, urologista em Campinas",
    type: "website",
    breadcrumb: "Disfunção erétil em Campinas",
  },
  "/preenchimento-peniano-sao-paulo": {
    title: "Preenchimento peniano em São Paulo: Vila Olímpia",
    description:
      "Preenchimento com ácido hialurônico feito por urologista em São Paulo, na Vila Olímpia. Avaliação presencial com exame antes de qualquer indicação.",
    image: OG_IMAGE_ESTETICA_INTIMA,
    imageAlt: "Preenchimento peniano em São Paulo com o Dr. Felipe de Bulhões",
    type: "website",
    breadcrumb: "Preenchimento peniano em São Paulo",
  },
  "/saude-da-prostata": {
    title: "Saúde da Próstata e HPB em SP | Dr. Felipe de Bulhões",
    description:
      "Avaliação da próstata em São Paulo e Campinas: check-up prostático, rastreio e tratamentos minimamente invasivos para próstata aumentada (HPB).",
    image: DEFAULT_OG_IMAGE,
    imageAlt: "Saúde da Próstata e tratamento de HPB — Dr. Felipe de Bulhões",
    type: "website",
    breadcrumb: "Saúde da próstata",
  },
  "/litotripsia-calculo-renal": {
    title: "Pedra no rim em São Paulo: cirurgia a laser sem cortes",
    description:
      "Tratamento de cálculos renais (pedra nos rins) e ureterais em São Paulo e Campinas: litotripsia a laser flexível sem cortes, cólica renal e prevenção.",
    image: DEFAULT_OG_IMAGE,
    imageAlt: "Cálculo renal e litotripsia a laser — Dr. Felipe de Bulhões",
    type: "website",
    breadcrumb: "Cálculos renais e litotripsia a laser",
  },
  "/cirurgia-robotica-urologia": {
    title: "Cirurgia Robótica Urológica em SP | Dr. Felipe de Bulhões",
    description:
      "Cirurgia robótica e videolaparoscópica em urologia em São Paulo e Campinas: prostatectomia robótica, nefrectomia parcial e reconstruções com visão 3D.",
    image: DEFAULT_OG_IMAGE,
    imageAlt: "Cirurgia robótica em urologia — Dr. Felipe de Bulhões",
    type: "website",
    breadcrumb: "Cirurgia robótica em urologia",
  },
  "/avaliacao-urodinamica": {
    title: "Bexiga hiperativa e urodinâmica em São Paulo e Campinas",
    description:
      "Urologista para bexiga hiperativa, hiperatividade do detrusor e incontinência: estudo urodinâmico de 30 a 40 minutos e tratamento em São Paulo e Campinas.",
    image: DEFAULT_OG_IMAGE,
    imageAlt: "Exame de urodinâmica e incontinência urinária — Dr. Felipe de Bulhões",
    type: "website",
    breadcrumb: "Exame de urodinâmica",
  },
  "/uro-oncologia": {
    title: "Uro-Oncologia em SP e Campinas | Dr. Felipe de Bulhões",
    description:
      "Diagnóstico e cirurgia de tumores urológicos (próstata, rim, bexiga e testículo) em São Paulo e Campinas, com cirurgia robótica quando indicada.",
    image: DEFAULT_OG_IMAGE,
    imageAlt: "Uro-oncologia em São Paulo e Campinas — Dr. Felipe de Bulhões",
    type: "website",
    breadcrumb: "Uro-oncologia",
  },
};

const EDUCATIONAL_LABELS: Record<string, string> = {
  "/educativo/tratamentos-hpb": "Tratamentos para HPB",
  "/educativo/cirurgias-minimamente-invasivas": "Cirurgias minimamente invasivas",
  "/educativo/orientacoes-pos-operatorias": "Orientações pós-operatórias",
  "/educativo/orientacoes-pre-operatorias": "Orientações pré-operatórias",
  "/educativo/calculos-renais": "Cálculos renais",
  "/educativo/hipogonadismo": "Hipogonadismo e testosterona",
  "/educativo/sindrome-metabolica": "Síndrome metabólica",
  "/educativo/procedimentos-andrologicos": "Procedimentos urológicos",
  "/educativo/disfuncao-eretil": "Disfunção erétil",
  "/educativo/exame-prostata": "Exame de próstata",
  "/educativo/urodinamica": "Urodinâmica",
  "/educativo/infeccao-urinaria": "Infecção urinária no homem",
  "/educativo/cancer-prostata": "Câncer de próstata",
  "/educativo/biopsia-prostata": "Biópsia de próstata",
  "/educativo/vasectomia": "Vasectomia",
  "/educativo/litotripsia-laser": "Litotripsia a laser",
  "/educativo/cirurgia-robotica": "Cirurgia robótica",
  "/educativo/cancer-bexiga": "Câncer de bexiga",
  "/educativo/tratamento-cancer-prostata": "Tratamento do câncer de próstata",
  "/educativo/incontinencia-urinaria": "Incontinência urinária",
  "/educativo/infertilidade-masculina": "Infertilidade masculina",
  "/educativo/doenca-peyronie": "Doença de Peyronie",
  "/educativo/protese-peniana": "Prótese peniana",
  "/educativo/varicocele": "Varicocele",
  "/educativo/hiperplasia-prostatica": "Próstata aumentada (HPB)",
  "/educativo/engrossamento-peniano": "Engrossamento peniano com ácido hialurônico",
};

const LOCATION_LABELS: Record<string, string> = {
  "/local/campinas-day-hospital": "Campinas Day Hospital",
  "/local/cult-med-vila-olimpia": "CULT Clinic Vila Olímpia",
  "/local/cemed-sao-luiz-campinas": "CEMED Rede D'Or São Luiz Campinas",
};

/**
 * Título e descrição escritos para a busca, usados nas páginas com muitas
 * impressões e poucos cliques. Sem promessa de resultado (CFM 2.336/2023).
 */
const SEARCH_SNIPPETS: Record<string, Pick<PageMetadata, "title" | "description">> = {
  "/blog/prostatite-aguda-cronica-dor-pelvica": {
    title: "Dor na próstata: prostatite aguda e crônica",
    description:
      "Prostatite é inflamação ou dor ligada à próstata: infecção aguda, infecção que volta ou dor pélvica crônica. Sintomas, exames e tratamento de cada tipo.",
  },
  "/blog/fimose-em-adultos-e-criancas-tratamento": {
    title: "Fimose em adulto é normal? Quando tratar",
    description:
      "Fimose no adulto não é o esperado. Veja quando a pomada resolve, quando a cirurgia é indicada e o que é normal na criança. Dr. Felipe de Bulhões.",
  },
  "/blog/urologista-medico-do-homem-desde-jovem": {
    title: "Médico da saúde do homem: por que é o urologista",
    description:
      "O urologista é o médico da saúde do homem: próstata, rins, bexiga, ereção, fertilidade e hormônios, da adolescência em diante. Dr. Felipe de Bulhões.",
  },
  "/blog/ejaculacao-precoce-causas-e-tratamentos": {
    title: "Ejaculação precoce tem cura? Causas e tratamento",
    description:
      "Ejaculação precoce tem tratamento. Entenda os tipos, as causas e as opções que o urologista discute na consulta, em linguagem simples. Dr. Felipe de Bulhões.",
  },
  "/blog/vasectomia-campinas-guia-completo": {
    title: "Vasectomia em Campinas: como é feita e onde fazer",
    description:
      "Vasectomia em Campinas com urologista: anestesia local, cerca de 20 a 30 minutos, recuperação e espermograma de controle. No Campinas Day Hospital, Cambuí.",
  },
  "/blog/hiperplasia-prostatica-benigna-tratamentos-modernos": {
    title: "Medicamentos para HPB e cirurgias: quando usar cada um",
    description:
      "Remédios para próstata aumentada (HPB): alfa-bloqueadores como a tansulosina, finasterida e dutasterida, e quando a cirurgia entra. Diretrizes EAU 2026 e AUA.",
  },
  "/blog/estenose-de-uretra-sintomas-tratamento": {
    title: "Estenose de uretra: estreitamento, sintomas e cirurgia",
    description:
      "Estenose é o estreitamento da uretra por uma cicatriz. Causa jato fraco e se confunde com próstata aumentada. Veja causas, exames e quando operar.",
  },
  "/blog/psa-rastreamento-cancer-prostata-2026": {
    title: "PSA em 2026: o que mudou no rastreamento da próstata",
    description:
      "A AUA e a SUO atualizaram em 2026 a diretriz de detecção precoce do câncer de próstata. Veja quando começar o PSA, o intervalo e o papel da ressonância.",
  },
  "/blog/quando-procurar-urologista": {
    title: "10 sinais de que você deve procurar um urologista",
    description:
      "Quando procurar um urologista: sangue na urina, jato fraco, acordar à noite para urinar, dor ou nódulo no testículo e outros sinais que pedem avaliação.",
  },
  "/blog/incontinencia-urinaria-pos-prostatectomia": {
    title: "Incontinência urinária após prostatectomia: recuperação",
    description:
      "A perda de urina depois da retirada da próstata é temporária na maioria dos casos e melhora ao longo de 12 meses. Veja por que ocorre e os tratamentos.",
  },
  "/educativo/tratamentos-hpb": {
    title: "Tratamentos para próstata aumentada (HPB): opções",
    description:
      "Remédios e cirurgias para a próstata aumentada (HPB), com base nas diretrizes EAU e AUA. Guia do urologista Dr. Felipe de Bulhões.",
  },
  "/educativo/cirurgias-minimamente-invasivas": {
    title: "Cirurgia minimamente invasiva em urologia: técnicas",
    description:
      "O que é cirurgia minimamente invasiva em urologia e como diferem endourologia, LECO, laparoscopia e robótica. Guia do urologista Dr. Felipe de Bulhões.",
  },
  "/educativo/orientacoes-pos-operatorias": {
    title: "Pós-operatório urológico e cateter duplo J: cuidados",
    description:
      "O que é esperado depois das cirurgias urológicas, os cuidados com o cateter duplo J e quando procurar atendimento. Guia do Dr. Felipe de Bulhões.",
  },
  "/educativo/orientacoes-pre-operatorias": {
    title: "Preparo para cirurgia urológica: jejum, remédios e exames",
    description:
      "Jejum, medicamentos, anticoagulantes, exames e checklist antes da cirurgia urológica. Guia do urologista Dr. Felipe de Bulhões.",
  },
  "/educativo/calculos-renais": {
    title: "Cálculos renais: prevenção, tratamentos e duplo J",
    description:
      "Como prevenir pedra nos rins, quais são os tratamentos minimamente invasivos e o que saber sobre o cateter duplo J. Guia do urologista Dr. Felipe de Bulhões.",
  },
  "/educativo/hipogonadismo": {
    title: "Hipogonadismo: sintomas, exames e quando repor testosterona",
    description:
      "Como saber se tem hipogonadismo: sintomas, 2 dosagens de testosterona pela manhã e quando a reposição é indicada. Guia do urologista Dr. Felipe de Bulhões.",
  },
  "/educativo/sindrome-metabolica": {
    title: "Testosterona acelera o metabolismo? Síndrome metabólica",
    description:
      "Testosterona baixa reduz massa muscular e metabolismo basal e favorece gordura abdominal. A relação com a síndrome metabólica e quando a reposição é indicada.",
  },
  "/educativo/procedimentos-andrologicos": {
    title: "Postectomia e vasectomia juntas: como são feitas",
    description:
      "Postectomia e vasectomia podem ser feitas no mesmo ato, conforme avaliação em consulta. Veja anestesia, recuperação e sinais de alerta de cada procedimento.",
  },
  "/educativo/disfuncao-eretil": {
    title: "Disfunção erétil: causas, diagnóstico e tratamentos",
    description:
      "Causas da disfunção erétil, como é feito o diagnóstico e as opções de tratamento discutidas com o médico. Guia do urologista Dr. Felipe de Bulhões.",
  },
  "/educativo/exame-prostata": {
    title: "Como é feito o exame de próstata: toque retal e PSA",
    description:
      "Como é feito o exame de próstata: o toque retal leva segundos e o PSA é exame de sangue. Preparo, quando fazer e mitos. Guia do Dr. Felipe de Bulhões.",
  },
  "/educativo/urodinamica": {
    title: "Urodinâmica: o que é o exame e como é feito",
    description:
      "Urodinâmica é o exame que mede como a bexiga enche e esvazia. Veja como é feito, quanto dura, o preparo e quando é indicado. Dr. Felipe de Bulhões.",
  },
  "/educativo/infeccao-urinaria": {
    title: "Infecção urinária no homem: causas, sintomas e tratamento",
    description:
      "Causas e sintomas da infecção urinária masculina, tratamento e quando procurar o urologista. Guia do urologista Dr. Felipe de Bulhões.",
  },
  "/educativo/cancer-prostata": {
    title: "Câncer de próstata: PSA, biópsia, Gleason e tratamento",
    description:
      "Câncer de próstata: diagnóstico, PSA, biópsia, Gleason, estadiamento e tratamento. Guia do urologista Dr. Felipe de Bulhões.",
  },
  "/educativo/biopsia-prostata": {
    title: "Biópsia de próstata: como é feita, preparo e complicações",
    description:
      "Indicações da biópsia de próstata, preparo, técnicas transperineal e transretal e complicações. Guia do urologista Dr. Felipe de Bulhões.",
  },
  "/educativo/cirurgia-robotica": {
    title: "Cirurgia robótica em urologia: como é e recuperação",
    description:
      "Prostatectomia, nefrectomia parcial e cistectomia robóticas: como são feitas e como é a recuperação. Guia do urologista Dr. Felipe de Bulhões.",
  },
  "/educativo/cancer-bexiga": {
    title: "Câncer de bexiga: sintomas, diagnóstico e tratamento",
    description:
      "Sangue na urina, cistoscopia, RTU, BCG intravesical, cistectomia e imunoterapia no câncer de bexiga. Guia do urologista Dr. Felipe de Bulhões.",
  },
  "/educativo/tratamento-cancer-prostata": {
    title: "Tratamento do câncer de próstata: opções por risco",
    description:
      "Vigilância ativa, cirurgia robótica, radioterapia e hormonioterapia conforme o grupo de risco. Guia do urologista Dr. Felipe de Bulhões.",
  },
  "/educativo/incontinencia-urinaria": {
    title: "Incontinência urinária masculina: causas e tratamentos",
    description:
      "Incontinência após prostatectomia: exercícios de Kegel, sling masculino e esfíncter artificial. Guia do urologista Dr. Felipe de Bulhões.",
  },
  "/educativo/infertilidade-masculina": {
    title: "Infertilidade masculina: causas, exames e tratamentos",
    description:
      "Espermograma, varicocele, azoospermia, terapia hormonal, micro-TESE e reprodução assistida. Guia do urologista Dr. Felipe de Bulhões.",
  },
  "/educativo/doenca-peyronie": {
    title: "Doença de Peyronie tem tratamento? Fases e opções",
    description:
      "Curvatura peniana adquirida: fases da doença, tratamento clínico, plicatura, enxerto e prótese. Guia do urologista Dr. Felipe de Bulhões.",
  },
  "/educativo/protese-peniana": {
    title: "Prótese peniana inflável: como funciona e como fica",
    description:
      "Como funciona a prótese peniana inflável, como fica em repouso, a diferença para a maleável, a cirurgia e os riscos. Dr. Felipe de Bulhões, SP e Campinas.",
  },
  "/educativo/varicocele": {
    title: "Varicocele: sintomas, diagnóstico e tratamento cirúrgico",
    description:
      "O que é a varicocele, sintomas, classificação, diagnóstico e tratamento cirúrgico. Guia do urologista Dr. Felipe de Bulhões.",
  },
  "/educativo/hiperplasia-prostatica": {
    title: "Próstata aumentada (HPB): sintomas e tratamento",
    description:
      "O que é a hiperplasia prostática benigna, sintomas, diagnóstico, medicamentos e cirurgias. Guia do urologista Dr. Felipe de Bulhões.",
  },
  "/local/cult-med-vila-olimpia": {
    title: "Urologista na Vila Olímpia: CULT Clinic | Particular",
    description:
      "Dr. Felipe de Bulhões atende na CULT Clinic: Rua do Rocio, 199, conjunto 81, 8º andar, Vila Olímpia, São Paulo. Consulta particular às segundas e quartas.",
  },
  "/local/cemed-sao-luiz-campinas": {
    title: "CEMED Rede D'Or São Luiz Campinas: urologista no Centro",
    description:
      "Dr. Felipe de Bulhões atende no CEMED Rede D'Or São Luiz: Av. Andrade Neves, 863, Centro, Campinas. Consultas, cirurgias e exames urológicos.",
  },
  "/educativo/litotripsia-laser": {
    title: "Litotripsia a laser: como é feita, preparo e recuperação",
    description:
      "Como é feita a litotripsia a laser para pedra nos rins e no ureter: indicações, preparo, recuperação e riscos. Guia do urologista Dr. Felipe de Bulhões.",
  },
  "/educativo/vasectomia": {
    title: "Como funciona a vasectomia: cirurgia e recuperação",
    description:
      "Como funciona a vasectomia: anestesia local, duração, recuperação, riscos e o espermograma de controle. Guia do urologista Dr. Felipe de Bulhões.",
  },
  "/educativo/engrossamento-peniano": {
    title: "Engrossamento peniano com ácido hialurônico: como é feito",
    description:
      "Como é feito o engrossamento peniano com ácido hialurônico: anestesia local, cânula, duração de 12 a 18 meses, riscos e reversão. Urologista em SP e Campinas.",
  },
  "/local/campinas-day-hospital": {
    title: "Urologista no Campinas Day Hospital, Cambuí | Particular",
    description:
      "Dr. Felipe de Bulhões atende no Campinas Day Hospital: Av. Benjamin Constant, 1991, Cambuí, Campinas. Atendimento particular, às sextas, das 18h às 20h.",
  },
};

const BLOG_TITLES: Record<string, string> = {
  "importancia-saude-urologica-preventiva": "A importância da saúde urológica preventiva",
  "urologista-medico-do-homem-desde-jovem": "O urologista é o médico do homem",
  "pedra-no-rim-o-que-fazer": "Pedra no rim: o que fazer",
  "quando-procurar-urologista": "10 sinais de que você deve procurar um urologista",
  "cirurgia-robotica-urologica": "Cirurgia robótica urológica: o que você precisa saber",
  "urologista-campinas-quando-procurar": "Quando procurar um urologista em Campinas",
  "vasectomia-campinas-guia-completo": "Vasectomia em Campinas: guia completo",
  "cirurgia-robotica-urologia-campinas": "Cirurgia robótica em urologia em Campinas",
  "incontinencia-urinaria-pos-prostatectomia": "Incontinência urinária pós-prostatectomia",
  "psa-rastreamento-cancer-prostata-2026": "PSA e rastreamento do câncer de próstata",
  "hiperplasia-prostatica-benigna-tratamentos-modernos": "HPB: tratamentos modernos",
  "ejaculacao-precoce-causas-e-tratamentos": "Ejaculação precoce: causas e tratamentos",
  "cancer-de-rim-sintomas-diagnostico-tratamento": "Câncer de rim: sintomas, diagnóstico e tratamento",
  "cancer-de-testiculo-sinais-e-autoexame": "Câncer de testículo: sinais de alerta e tratamento",
  "fimose-em-adultos-e-criancas-tratamento": "Fimose em crianças e adultos: quando tratar",
  "prostatite-aguda-cronica-dor-pelvica": "Prostatite aguda, crônica e dor pélvica",
  "estenose-de-uretra-sintomas-tratamento": "Estenose de uretra: sintomas e tratamento",
  "bexiga-hiperativa-urgencia-urinaria-tratamento": "Bexiga hiperativa: urgência urinária tem tratamento",
  "ists-e-hpv-no-homem-prevencao-e-tratamento": "ISTs e HPV no homem: prevenção e tratamento",
  "preenchimento-peniano-4-perguntas-antes-de-fazer": "Preenchimento peniano: 4 perguntas antes de decidir",
};

const BLOG_IMAGES: Record<string, string> = {
  "importancia-saude-urologica-preventiva":
    `${SITE_ORIGIN}/manus-storage/og-banner-blog-importancia-saude-urologica-preventiva-marrom-neutro_feefe8de.png`,
  "urologista-medico-do-homem-desde-jovem":
    `${SITE_ORIGIN}/manus-storage/og-banner-blog-urologista-medico-do-homem-desde-jovem-marrom-neutro_84182cb0.png`,
  "pedra-no-rim-o-que-fazer":
    `${SITE_ORIGIN}/manus-storage/og-banner-blog-pedra-no-rim-o-que-fazer-marrom-neutro_dde4e1b4.png`,
  "quando-procurar-urologista":
    `${SITE_ORIGIN}/manus-storage/og-banner-blog-quando-procurar-urologista-marrom-neutro_79078219.png`,
  "cirurgia-robotica-urologica":
    `${SITE_ORIGIN}/manus-storage/og-banner-blog-cirurgia-robotica-urologica-marrom-neutro_48c2742e.png`,
  "urologista-campinas-quando-procurar":
    `${SITE_ORIGIN}/manus-storage/og-banner-blog-urologista-campinas-quando-procurar-marrom-neutro_40197d20.png`,
  "vasectomia-campinas-guia-completo":
    `${SITE_ORIGIN}/manus-storage/og-banner-blog-vasectomia-campinas-guia-completo-marrom-neutro_9beca3d7.png`,
  "cirurgia-robotica-urologia-campinas":
    `${SITE_ORIGIN}/manus-storage/og-banner-blog-cirurgia-robotica-urologia-campinas-marrom-neutro_3fb671ac.png`,
  "incontinencia-urinaria-pos-prostatectomia":
    `${SITE_ORIGIN}/manus-storage/og-banner-blog-incontinencia-urinaria-pos-prostatectomia-marrom-neutro_390dc58f.png`,
  "psa-rastreamento-cancer-prostata-2026":
    `${SITE_ORIGIN}/manus-storage/og-banner-blog-psa-rastreamento-cancer-prostata-2026-marrom-neutro_48bbf9f6.png`,
  "hiperplasia-prostatica-benigna-tratamentos-modernos":
    `${SITE_ORIGIN}/manus-storage/og-banner-blog-hiperplasia-prostatica-benigna-tratamentos-modernos-marrom-neutro_8a3fc8ef.png`,
  "ejaculacao-precoce-causas-e-tratamentos":
    `${SITE_ORIGIN}/manus-storage/og-banner-blog-ejaculacao-precoce-causas-e-tratamentos-marrom-neutro.jpg`,
  "cancer-de-rim-sintomas-diagnostico-tratamento":
    `${SITE_ORIGIN}/manus-storage/og-banner-blog-cancer-de-rim-sintomas-diagnostico-tratamento-marrom-neutro.jpg`,
  "cancer-de-testiculo-sinais-e-autoexame":
    `${SITE_ORIGIN}/manus-storage/og-banner-blog-cancer-de-testiculo-sinais-e-autoexame-marrom-neutro.jpg`,
  "fimose-em-adultos-e-criancas-tratamento":
    `${SITE_ORIGIN}/manus-storage/og-banner-blog-fimose-em-adultos-e-criancas-tratamento-marrom-neutro.jpg`,
  "prostatite-aguda-cronica-dor-pelvica":
    `${SITE_ORIGIN}/manus-storage/og-banner-blog-prostatite-aguda-cronica-dor-pelvica-marrom-neutro.jpg`,
  "estenose-de-uretra-sintomas-tratamento":
    `${SITE_ORIGIN}/manus-storage/og-banner-blog-estenose-de-uretra-sintomas-tratamento-marrom-neutro.jpg`,
  "bexiga-hiperativa-urgencia-urinaria-tratamento":
    `${SITE_ORIGIN}/manus-storage/og-banner-blog-bexiga-hiperativa-urgencia-urinaria-tratamento-marrom-neutro.jpg`,
  "ists-e-hpv-no-homem-prevencao-e-tratamento":
    `${SITE_ORIGIN}/manus-storage/og-banner-blog-ists-e-hpv-no-homem-prevencao-e-tratamento-marrom-neutro.jpg`,
  "preenchimento-peniano-4-perguntas-antes-de-fazer":
    `${SITE_ORIGIN}/manus-storage/og-banner-blog-preenchimento-peniano-4-perguntas-antes-de-fazer-marrom-neutro.jpg`,
};

function genericEducationalMetadata(label: string): PageMetadata {
  return {
    title: `${label} | Dr. Felipe de Bulhões — Urologista`,
    description: `Informações educativas sobre ${label.toLocaleLowerCase("pt-BR")}, com linguagem clara, segurança e referências para orientar a conversa com o urologista.`,
    image: DEFAULT_OG_IMAGE,
    imageAlt: `${label} — conteúdo educativo de urologia`,
    type: "website",
    breadcrumb: label,
  };
}

function genericLocationMetadata(label: string): PageMetadata {
  return {
    title: `Urologista em ${label} | Dr. Felipe de Bulhões`,
    description: `Informações sobre atendimento urológico particular em ${label}, com opções de agendamento e localização.`,
    image: DEFAULT_OG_IMAGE,
    imageAlt: `Atendimento urológico em ${label}`,
    type: "website",
    breadcrumb: label,
  };
}

// O Google corta títulos perto de 60 caracteres e descrições perto de 160.
const MAX_TITLE_LENGTH = 65;
const MAX_DESCRIPTION_LENGTH = 160;

function genericBlogMetadata(title: string, image = DEFAULT_OG_IMAGE): PageMetadata {
  const withName = `${title} | Dr. Felipe de Bulhões`;
  const longDescription = `${title}. Artigo educativo de urologia do Dr. Felipe de Bulhões (CRM-SP 202291), em linguagem clara e responsável.`;
  return {
    title: withName.length <= MAX_TITLE_LENGTH ? withName : title,
    description:
      longDescription.length <= MAX_DESCRIPTION_LENGTH
        ? longDescription
        : `${title}. Artigo educativo do urologista Dr. Felipe de Bulhões (CRM-SP 202291).`,
    image,
    imageAlt: `${title} — Blog de Urologia`,
    type: "article",
    breadcrumb: title,
  };
}

/** Título e descrição de busca da rota, quando ela tiver texto próprio. */
export function getSearchSnippet(input: string) {
  return SEARCH_SNIPPETS[normalizeSitePath(input)];
}

/** Returns a deterministic metadata set for the URL delivered to crawlers and browsers. */
export function getPageMetadata(input: string): PageMetadata {
  const pathname = normalizeSitePath(input);
  const exact = ROUTE_METADATA[pathname];
  if (exact) return exact;

  const educationalLabel = EDUCATIONAL_LABELS[pathname];
  if (educationalLabel) {
    return { ...genericEducationalMetadata(educationalLabel), ...SEARCH_SNIPPETS[pathname] };
  }

  const locationLabel = LOCATION_LABELS[pathname];
  if (locationLabel) {
    return { ...genericLocationMetadata(locationLabel), ...SEARCH_SNIPPETS[pathname] };
  }

  if (pathname.startsWith("/blog/")) {
    const slug = pathname.slice("/blog/".length);
    const title = BLOG_TITLES[slug];
    if (title) return { ...genericBlogMetadata(title, BLOG_IMAGES[slug]), ...SEARCH_SNIPPETS[pathname] };
  }

  return DEFAULT_METADATA;
}

/**
 * Título e descrição que o servidor entrega para uma página indexável. As
 * páginas usam este valor no navegador para não trocar o título depois que o
 * JavaScript carrega. Retorna null nas rotas fora do índice.
 */
export function getIndexedDocumentMeta(input: string): Pick<PageMetadata, "title" | "description"> | null {
  if (!isIndexableSitePath(normalizeSitePath(input))) return null;
  const { title, description } = getPageMetadata(input);
  return { title, description };
}

/**
 * Returns only the public, indexable metadata that is emitted in the server
 * response. Internal tools use this to preview social cards without loading a
 * remote crawler or accidentally offering previews for noindex routes.
 */
export function getSocialPreviewData(input: string): SocialPreviewData | null {
  const pathname = normalizeSitePath(input);
  if (!isIndexableSitePath(pathname)) return null;

  return {
    pathname,
    canonicalUrl: `${SITE_ORIGIN}${pathname}`,
    metadata: getPageMetadata(pathname),
  };
}

/** Returns visual and JSON-LD breadcrumb items only for indexable public pages. */
export function getBreadcrumbItems(input: string): SiteBreadcrumb[] {
  const pathname = normalizeSitePath(input);
  if (pathname === "/" || !isIndexableSitePath(pathname)) return [];

  const current = getPageMetadata(pathname);
  const home: SiteBreadcrumb = { name: "Início", url: "/" };

  if (pathname === "/blog") return [home, { name: current.breadcrumb, url: pathname }];
  if (pathname.startsWith("/blog/")) {
    return [home, { name: "Blog", url: "/blog" }, { name: current.breadcrumb, url: pathname }];
  }
  if (pathname.startsWith("/local/")) {
    return [
      home,
      { name: "Consultórios", url: "/consultorios" },
      { name: current.breadcrumb, url: pathname },
    ];
  }

  return [home, { name: current.breadcrumb, url: pathname }];
}
