/**
 * Landing Page: Estética Íntima Masculina e Cirurgia Genital Funcional (/estetica-intima-masculina)
 * Padrão de Conversão inspirado em /preenchimento-peniano
 */
import { Eye, Info, ShieldCheck, UserCheck } from "lucide-react";
import AreaLandingPageTemplate, {
  type AreaLandingPageConfig,
} from "@/components/AreaLandingPageTemplate";

const config: AreaLandingPageConfig = {
  campaignSlug: "estetica-intima-masculina",
  path: "/estetica-intima-masculina",
  pageTitle: "Estética Íntima Masculina e Botox Peniano em SP e Campinas | Dr. Felipe de Bulhões",
  pageDescription:
    "Avaliação especializada em Estética Íntima Masculina com Urologista em São Paulo e Campinas. Preenchimento peniano com ácido hialurônico, Botox peniano (toxina botulínica), escrotoplastia, Peyronie e postectomia estética.",
  medicalCondition: "Estética Genital Masculina, Botox Peniano, Doença de Peyronie e Reconstrução Urológica",
  heroBadge: "Estética e Reconstrução Genital · Sigilo médico",
  heroTitle: "Estética Íntima Masculina e Harmonia Genital",
  answerQuestion: "O que é o botox peniano?",
  answerLead:
    "É a toxina botulínica aplicada no músculo da pele do pênis e do escroto para reduzir a retração em repouso. Não engrossa; dura de 4 a 6 meses.",
  answerSummary:
    "A estética íntima masculina reúne procedimentos urológicos para a aparência e o conforto da região genital do homem, como o preenchimento peniano com ácido hialurônico, a aplicação de toxina botulínica, a postectomia e a escrotoplastia. A indicação depende de consulta e exame com o urologista, que explica benefícios, limites e riscos de cada opção. O Dr. Felipe de Bulhões (CRM-SP 202291, RQE 146538) atende em São Paulo (Vila Olímpia) e em Campinas.",
  heroSubtitleHtml: (
    <>
      Procedimentos urológicos estéticos e funcionais conduzidos por cirurgião urologista:{" "}
      <strong className="text-white font-semibold">
        preenchimento peniano com ácido hialurônico
      </strong>
      , <strong className="text-white font-semibold">Botox peniano e escrotal (toxina botulínica)</strong>,{" "}
      <strong className="text-white font-semibold">postectomia estética</strong>,{" "}
      <strong className="text-white font-semibold">escrotoplastia</strong> e correção de{" "}
      <strong className="text-white font-semibold">curvatura peniana (Peyronie)</strong> — com
      discrição total e expectativas realistas em{" "}
      <strong className="text-white font-semibold">São Paulo</strong> e{" "}
      <strong className="text-white font-semibold">Campinas</strong>.
    </>
  ),
  heroHighlights: [
    {
      icon: Eye,
      title: "Sigilo em 4 Camadas",
      desc: "Agendamento codificado e atendimento privado sem exposição na recepção",
    },
    {
      icon: ShieldCheck,
      title: "Precisão Anatômica",
      desc: "Procedimentos realizados exclusivamente por Urologista e Cirurgião (TCBC)",
    },
    {
      icon: UserCheck,
      title: "Protocolos Reversíveis",
      desc: "Ácido Hialurônico e Toxina Botulínica seguros, sem uso de PMMA",
    },
  ],
  synthesisCard: {
    eyebrow: "Síntese em Estética Urológica",
    title: "Harmonia estética sem comprometer a função erétil",
    items: [
      {
        title: "Preenchimento Peniano com Ácido Hialurônico",
        desc: "Aumento de circunferência (espessura) e menor retração no estado flácido, em procedimento ambulatorial de 30–45 minutos sem cortes e reversível com hialuronidase.",
      },
      {
        title: "Botox Peniano e Escrotal (Toxina Botulínica)",
        desc: "Relaxamento seletivo da musculatura lisa (fáscia de Dartos) para reduzir a retração peniana no estado flácido e suavizar a bolsa escrotal.",
      },
      {
        title: "Postectomia Estética, Frenuloplastia e Escrotoplastia",
        desc: "Remoção precisa do excesso de prepúcio, alongamento do freio curto e correção da prega peno-escrotal (webbed penis) com acabamento microcirúrgico.",
      },
      {
        title: "Tratamento da Curvatura Peniana (Doença de Peyronie e Congênita)",
        desc: "Abordagem clínica e cirúrgica especializada para restaurar o eixo funcional do pênis e a segurança na relação sexual.",
      },
    ],
  },
  howItWorks: {
    eyebrow: "Abordagem Médica Ética e Especializada",
    title: "Quais procedimentos compõem a Estética Íntima Masculina?",
    intro:
      "A insatisfação com a aparência genital ou alterações anatômicas adquiridas impactam diretamente a autoconfiança masculina e a qualidade da vida íntima. Na urologia moderna, tratamos essas queixas com rigor anatômico, segurança e total naturalidade.",
    cards: [
      {
        title: "Preenchimento com Ácido Hialurônico & Botox Peniano (Sinergia Não Cirúrgica)",
        paragraphs: [
          "Enquanto o Preenchimento Peniano com Ácido Hialurônico (depositado com microcânula entre as fáscias de Dartos e Buck) aumenta a circunferência, o Botox Peniano (Toxina Botulínica Tipo A) atua relaxando as fibras musculares lisas hiperativas da túnica de Dartos.",
          "Esse relaxamento muscular bloqueia o reflexo adrenérgico de encolhimento acentuado (muito comum no frio, estresse ou prática esportiva) e relaxa a bolsa escrotal (Scrotox). Ele não aumenta o tamanho do pênis. A aplicação é superficial e não trata a ereção.",
        ],
        footer:
          "Os dois são feitos em consultório, isolados ou juntos: o preenchimento leva cerca de 30 a 45 minutos e a toxina, de 15 a 20 minutos.",
      },
      {
        title: "Refinamento Cirúrgico: Postectomia, Escrotoplastia e Peyronie",
        paragraphs: [
          "Muitas queixas estéticas e funcionais decorrem de excesso de pele prepucial, cicatrizes inestéticas de cirurgias antigas, inserção alta da bolsa escrotal na haste peniana (penoscrotal webbing) ou curvaturas adquiridas (Doença de Peyronie).",
          "Com técnicas de cirurgia reconstrutiva urológica, corrigimos o contorno genital respeitando os planos vasculares e nervosos, com recuperação rápida e cicatrizes estrategicamente posicionadas.",
        ],
        footer: "Procedimentos ambulatoriais ou em regime de Hospital-Dia (alta no mesmo dia).",
      },
    ],
    metrics: [
      {
        metric: "Sigilo médico",
        label: "Privacidade no atendimento",
        detail: "Atendimento codificado desde o WhatsApp até a sala médica privada",
      },
      {
        metric: "Sem PMMA",
        label: "Material biocompatível",
        detail: "Uso exclusivo de materiais aprovados pela ANVISA e validados pelas diretrizes",
      },
      {
        metric: "Mesmo Dia",
        label: "Alta ambulatorial",
        detail: "Procedimentos realizados em consultório ou Day Hospital sem pernoite",
      },
      {
        metric: "Urologista",
        label: "Especialista no órgão",
        detail: "Domínio completo da anatomia funcional, vascular e nervosa genital",
      },
    ],
  },
  comparison: {
    navLabel: "Por que um urologista",
    eyebrow: "Critério Médico e Anatomia",
    title: "Por que fazer a avaliação com um urologista?",
    intro:
      "A região genital tem vasos e nervos próprios. Estes são os pontos que o urologista avalia antes de indicar qualquer procedimento:",
    modernLabel: "O que o urologista avalia",
    conventionalLabel: "Por que isso importa",
    conventionalIcon: Info,
    rows: [
      {
        criterion: "Anatomia",
        modernApproach:
          "As fáscias de Dartos e Buck, os corpos cavernosos, a uretra e o feixe de vasos e nervos do dorso do pênis.",
        conventionalApproach:
          "O produto precisa ficar no plano superficial, longe das estruturas da ereção e da sensibilidade.",
      },
      {
        criterion: "Estética, ereção e hormônios",
        modernApproach:
          "A queixa estética junto com a qualidade da ereção, placas de Peyronie, fimose e gordura pubiana.",
        conventionalApproach:
          "Às vezes a queixa tem outra causa, que precisa ser tratada antes ou no lugar do procedimento.",
      },
      {
        criterion: "Material usado",
        modernApproach:
          "Ácido hialurônico, que pode ser dissolvido com hialuronidase.",
        conventionalApproach:
          "Produtos definitivos, como o PMMA, podem causar nódulos, fibrose e deformidade de difícil correção.",
      },
      {
        criterion: "Expectativa",
        modernApproach:
          "O que o procedimento pode e não pode mudar, e quando a melhor conduta é não fazer.",
        conventionalApproach:
          "O preenchimento aumenta a espessura. Ele não aumenta o comprimento em ereção.",
      },
    ],
    calloutTitle: "Deseja conversar de forma confidencial sobre o seu caso?",
    calloutDescription:
      "Use o modo 'Mensagem Discreta' para agendar sua avaliação particular sem mencionar o procedimento na recepção.",
  },
  stepByStep: {
    eyebrow: "Jornada Discreta e Individualizada",
    title: "Como funciona o atendimento em Estética Íntima Masculina",
    intro:
      "Desenhamos cada etapa para que você se sinta acolhido, respeitado e seguro desde o primeiro contato.",
    steps: [
      {
        step: "01",
        title: "Agendamento Reservado pelo WhatsApp",
        duration: "Confidencial",
        description:
          "Você pode agendar usando nosso código de 'Avaliação Reservada', sem precisar explicar detalhes íntimos para a recepção.",
      },
      {
        step: "02",
        title: "Consulta Médica e Exame Anatômico",
        duration: "Sem Pressa",
        description:
          "Em consultório fechado com o Dr. Felipe, avaliamos a anatomia, elasticidade da pele, proporção, presença de retração ou curvatura e alinhamos expectativas reais.",
      },
      {
        step: "03",
        title: "Plano Personalizado (Consultório ou Day Hospital)",
        duration: "Sob Medida",
        description:
          "Definimos a indicação ideal: preenchimento com ácido hialurônico, Botox peniano/escrotal (em consultório), postectomia estética, frenuloplastia, escrotoplastia ou tratamento de Peyronie.",
      },
      {
        step: "04",
        title: "Execução com Conforto Anestésico",
        duration: "Conforme o procedimento",
        description:
          "Anestesia local para controlar a dor, ou sedação leve nos procedimentos cirúrgicos no Day Hospital. O desconforto varia de pessoa para pessoa.",
      },
      {
        step: "05",
        title: "Alta no Mesmo Dia e Recuperação Rápida",
        duration: "Ambulatorial",
        description:
          "Você retorna para casa caminhando normalmente no mesmo dia, com todas as orientações escritas e canal direto de contato.",
      },
      {
        step: "06",
        title: "Revisão Médica de Acompanhamento",
        duration: "14 e 30 dias",
        description:
          "Acompanhamento presencial para conferir a acomodação tecidual, a cicatrização e a simetria final do resultado.",
      },
    ],
  },
  indicationsAndLimits: {
    eyebrow: "Transparência Clínica",
    title: "Principais queixas atendidas — e limites éticos",
    intro:
      "A boa medicina estética e reconstrutiva começa sabendo diferenciar o que traz resultados naturais e seguros do que deve ser evitado.",
    indicationsTitle: "Queixas e Procedimentos que Realizamos",
    indications: [
      "Preenchimento Peniano com Ácido Hialurônico para aumento de circunferência (espessura) e melhor contorno",
      "Botox Peniano e Escrotal (Toxina Botulínica) para combater a retração peniana acentuada no estado flácido (reflexo de Dartos hiperativo) e relaxar a musculatura escrotal",
      "Postectomia Estética (circuncisão) para excesso de pele, fimose, higienização ou revisão de cicatriz anterior irregular",
      "Frenuloplastia para freio bálano-prepucial curto que causa repuxamento, dor ou pequenas fissuras durante a ereção",
      "Escrotoplastia para correção de pele escrotal redundante ou inserção peno-escrotal alta ('webbed penis') e tratamento da Doença de Peyronie",
    ],
    limitsTitle: "O que Não Fazemos por Segurança do Paciente",
    limits: [
      "Jamais utilizamos PMMA (polimetilmetacrilato), silicone líquido ou hidroxiapatita na haste peniana devido ao risco grave de necrose e deformidade",
      "Não recomendamos secção isolada do ligamento suspensor do pênis sem indicação reconstrutiva estrita, pelo risco de instabilidade na ereção ('pênis em pêndulo')",
      "Não prometemos aumento do comprimento real dos corpos cavernosos em ereção através de preenchimento",
      "Não realizamos procedimentos na vigência de infecções ativas ou em pacientes com expectativas incompatíveis com a segurança anatômica",
      "Respeitamos rigorosamente a Resolução CFM nº 2.336/2023, preservando o sigilo e jamais expondo fotos íntimas de pacientes",
    ],
    timelineTitle: "Linha do Tempo Média de Recuperação",
    timeline: [
      {
        period: "Primeiras 24–48h",
        title: "Retorno à rotina leve",
        desc: "Trabalho de escritório e caminhadas leves liberados rapidamente conforme o procedimento realizado.",
      },
      {
        period: "Dias 3 a 14",
        title: "Atividades físicas",
        desc: "No preenchimento peniano, exercícios moderados após 3 a 5 dias e treinos intensos após 7 dias; nos procedimentos cirúrgicos com sutura, após 10 a 14 dias.",
      },
      {
        period: "Semanas 3 a 4",
        title: "Retorno sexual",
        desc: "4 semanas para preenchimento com ácido hialurônico e 3–4 semanas para postectomia/escrotoplastia.",
      },
      {
        period: "Dia 30",
        title: "Resultado estabilizado",
        desc: "Revisão médica final para confirmar acomodação natural, simetria e conforto funcional.",
      },
    ],
  },
  mythsAndFacts: [
    {
      myth: "“Procedimentos de estética íntima masculina prejudicam a ereção.”",
      fact: "Quando realizados pelo urologista nos planos fasciais superficiais corretos (acima da fáscia de Buck), os corpos cavernosos da ereção ficam fora da área tratada. No preenchimento, a sensibilidade ao toque na haste pode diminuir um pouco.",
    },
    {
      myth: "“Preenchimento peniano definitivo com PMMA é melhor porque dura para sempre.”",
      fact: "O PMMA é uma resina acrílica permanente que provoca reação inflamatória crônica, nódulos duros e deformidades que podem exigir cirurgia para remoção. O Ácido Hialurônico é biocompatível, macio ao toque e reversível com hialuronidase.",
    },
    {
      myth: "“Curvatura peniana que surgiu depois dos 40 anos vai sumir sozinha sem avaliação.”",
      fact: "A curvatura adquirida (Doença de Peyronie) possui uma fase inflamatória ativa e uma fase de estabilização da placa. Procurar o urologista precocemente é essencial para evitar a progressão da deformidade e proteger a função erétil.",
    },
    {
      myth: "“O Botox Peniano deixa o pênis flácido ou impede a ereção.”",
      fact: "O botox peniano relaxa o músculo de Dartos, que fica logo abaixo da pele, e reduz a retração em repouso. A aplicação é superficial e não age sobre o mecanismo da ereção.",
    },
  ],
  quiz: {
    title: "Responda em 30 segundos e veja quais opções levar para a consulta",
    question1Label: "Seu Objetivo Principal",
    question1Prompt: "Qual procedimento ou queixa você deseja avaliar?",
    question1Options: [
      {
        id: "preenchimento_botox",
        label: "Preenchimento com Ácido Hialurônico e/ou Botox Peniano (Calibre e Retração)",
        summaryText: "Preenchimento Peniano com Ácido Hialurônico e Botox Peniano",
      },
      {
        id: "postectomia_escroto",
        label: "Postectomia estética (fimose), freio curto ou Escrotoplastia",
        summaryText: "Refinamento Cirúrgico (Postectomia / Frenuloplastia / Escrotoplastia)",
      },
      {
        id: "peyronie_curvatura",
        label: "Curvatura peniana (Doença de Peyronie) ou reconstrução genital",
        summaryText: "Avaliação Especializada de Curvatura Peniana / Peyronie",
      },
    ],
    question2Label: "Sua Prioridade",
    question2Prompt: "O que é mais importante para você no atendimento?",
    question2Options: [
      { id: "sigilo_total", label: "Discrição absoluta desde o agendamento até a consulta" },
      { id: "naturalidade", label: "Resultado natural ao toque e segurança anatômica" },
      { id: "recuperacao_rapida", label: "Procedimento sem afastamento prolongado do trabalho" },
    ],
  },
  specialistFocusParagraph:
    "Urologista formado pelo Instituto D'Or de Ensino e Pesquisa (IDOR) e Cirurgião Geral Titular do Colégio Brasileiro de Cirurgiões (TCBC), o Dr. Felipe de Bulhões conduz os procedimentos de estética íntima e reconstrução genital masculina com avaliação individual e respeito à privacidade de cada paciente.",
  faqs: [
    {
      id: "faq-botox-peniano",
      category: "procedimento",
      question: "O que é o Botox Peniano (Toxina Botulínica) e quais são seus benefícios?",
      answer:
        "É a aplicação superficial de toxina botulínica tipo A na fáscia de Dartos, a camada muscular fina sob a pele do pênis e do escroto. Ela diminui o reflexo de encolhimento no estado flácido, comum no frio e no exercício. Não engrossa o pênis e não trata a ereção. É um uso fora de bula (off-label), indicado caso a caso depois do exame. A aplicação leva de 15 a 20 minutos no consultório, o efeito dura em média de 4 a 6 meses e pode ser associada ao preenchimento com ácido hialurônico.",
    },
    {
      id: "faq-preenchimento-detalhes",
      category: "procedimento",
      question: "Como funciona o preenchimento peniano com ácido hialurônico?",
      answer:
        "É um procedimento ambulatorial realizado no próprio consultório sob anestesia local, sem cortes, utilizando microcânula romba para depositar ácido hialurônico reticulado entre a fáscia de Dartos e a fáscia de Buck. O procedimento leva cerca de 30 a 45 minutos e aumenta a circunferência (espessura), com menor retração em repouso. O efeito dura em média de 1 a 2 anos, varia conforme o produto e pode ser revertido com hialuronidase. Você pode ver todos os diagramas anatômicos em nossa página exclusiva: /preenchimento-peniano.",
    },
    {
      id: "faq-escrotoplastia-webbing",
      category: "indicacoes",
      question: "O que é a escrotoplastia e a correção da prega peno-escrotal ('webbed penis')?",
      answer:
        "Alguns homens apresentam uma inserção alta da pele do escroto na face inferior do pênis (como uma 'vela de barco') ou flacidez escrotal acentuada, o que reduz visualmente o comprimento aparente da haste peniana e pode causar desconforto na relação ou em roupas justas. A escrotoplastia reposiciona esse ângulo peno-escrotal de forma rápida e segura.",
    },
    {
      id: "faq-postectomia-adulto",
      category: "procedimento",
      question: "Como fica a cicatriz da postectomia (circuncisão) estética no adulto?",
      answer:
        "Utilizamos técnica cirúrgica de precisão (sleeve resection) que posiciona a linha de sutura milimetricamente próxima ao sulco coronal, utilizando fios absorvíveis delicados que caem sozinhos, evitando marcas grosseiras e proporcionando transição suave e simétrica.",
    },
    {
      id: "faq-peyronie-tratamento",
      category: "indicacoes",
      question: "Quando a curvatura peniana (Doença de Peyronie) precisa de cirurgia?",
      answer:
        "Na fase inicial (inflamatória, com dor ou curvatura em mudança), o tratamento é clínico e medicamentoso para estabilizar a placa. Quando a curvatura já está estável há pelo menos 3–6 meses e dificulta ou impede a penetração, indicamos a correção cirúrgica personalizada (plicatura anatômica ou incisão de placa com enxerto, conforme o grau de curvatura e a função erétil).",
    },
    {
      id: "faq-sigilo-recepcao",
      category: "seguranca",
      question: "Preciso falar na recepção da clínica qual procedimento quero fazer?",
      answer:
        "Não. Ao iniciar o contato pelo WhatsApp usando o modo 'Discreta (Código Reservado)', seu agendamento entra no sistema apenas como consulta urológica particular. Você não precisa dizer o motivo na recepção.",
    },
    {
      id: "faq-botox-engrossa",
      category: "procedimento",
      question: "O botox peniano engrossa o pênis?",
      answer:
        "Não. A toxina botulínica relaxa o músculo de Dartos e diminui a retração do pênis no estado flácido, mas não aumenta a espessura. Quem quer mais circunferência precisa do preenchimento com ácido hialurônico; os dois podem ser combinados, conforme a avaliação na consulta.",
    },
    {
      id: "faq-botox-duracao",
      category: "recuperacao",
      question: "Quanto tempo dura o efeito do botox peniano?",
      answer:
        "O efeito médio da toxina botulínica na região genital é de 4 a 6 meses. Depois disso, a aplicação pode ser repetida se o urologista confirmar a indicação no retorno.",
    },
    {
      id: "faq-onde-campinas-sp",
      category: "indicacoes",
      question: "Onde fazer harmonização peniana em Campinas e São Paulo?",
      answer:
        "O Dr. Felipe de Bulhões atende de forma particular no Campinas Day Hospital (Av. Benjamin Constant, 1991, Cambuí, Campinas), e na CULT Clinic (Rua do Rocio, 199, conjunto 81, Vila Olímpia), em São Paulo. A primeira etapa é a consulta, com exame; o valor e a reserva estão em felipebulhoes.com/consulta.",
    },
    {
      id: "faq-valor-procedimento",
      category: "indicacoes",
      question: "Quanto custa o preenchimento ou o botox peniano?",
      answer:
        "O valor do procedimento depende do que for indicado no exame (quantidade de ácido hialurônico, número de sessões, aplicação de toxina botulínica) e é informado depois da consulta. A consulta particular custa R$ 850, presencial ou teleconsulta, com retorno em até 30 dias incluso.",
    },
  ],
  references: {
    guideLinkHref: "/preenchimento-peniano",
    guideLinkLabel: "Ver página completa de Preenchimento Peniano com Ácido Hialurônico",
    items: [
      "European Association of Urology (EAU) Guidelines on Sexual and Reproductive Health — Penile Size Abnormalities, Dysmorphophobia & Peyronie's Disease, 2025.",
      "Sexual Medicine Society of North America (SMSNA) Position Statements on Penile Girth Enhancement and Reconstructive Urology.",
      "American Urological Association (AUA) — Updates on Hyaluronic Acid Penile Augmentation & Peyronie's Disease Guideline.",
    ],
  },
  relatedLinks: [
    { href: "/preenchimento-peniano", label: "Preenchimento Peniano com Ácido Hialurônico" },
    { href: "/educativo/engrossamento-peniano", label: "Guia Educativo: Engrossamento Peniano" },
    { href: "/educativo/doenca-peyronie", label: "Doença de Peyronie" },
    { href: "/andrologia-performance-masculina", label: "Andrologia e Saúde Hormonal" },
  ],
};

export default function EsteticaIntimaMasculina() {
  return <AreaLandingPageTemplate config={config} />;
}
