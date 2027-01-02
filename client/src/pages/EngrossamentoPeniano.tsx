import { getPageMetadata } from "@shared/pageMetadata";
import EducationalLayout from "@/components/EducationalLayout";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { AlertCircle, ArrowRight, Check, CheckCircle, Clock, MapPin, MessageCircle, Shield, Users, X } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { FaviconInjector } from "@/components/FaviconInjector";
import { WhatsAppFloatingButton } from "@/components/WhatsAppFloatingButton";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { FAQSchema } from "@/components/SchemaMarkup";
import { trackWhatsAppClick } from "@/lib/analytics";
import { getWhatsAppUrl } from "@/lib/tracking";

// Molde dos guias (caminho 2): blocos sem cartão, título em Trajan pequeno,
// ícone no container padrão e notas com filete Taupe sobre papel.
const GUIDE_CARD = "gap-4 rounded-none border-0 bg-transparent py-0 shadow-none";
const GUIDE_TITLE = "flex items-center gap-3 font-serif text-xl font-normal leading-snug tracking-[0.03em] text-[#2E2520] dark:text-[#F7F5F2] sm:text-2xl";
const ICON_BOX = "w-7 h-7 rounded-md bg-[#B87333]/15 inline-flex items-center justify-center shrink-0";
const NOTE_BOX = "border-l border-[#8D7B6B] bg-[#FCFAF7] py-3 pl-4 pr-4 dark:border-[#A08E7E] dark:bg-white/5";
// O foldEducationalSections mantém aberto o bloco com "bg-amber-" na classe; o marcador preserva isso nos avisos.
const ALERT_MARK = "guide-alert-bg-amber-open";

// Fontes conferidas no PubMed em 11/12/2026. Número sem fonte não entra no guia.
const EVIDENCE_REFERENCES = [
  { authors: "Boiko, et al.", title: "The Efficacy of Injection Penile Girth Enhancement as an Option for Small Penis Syndrome Management.", journal: "Aesthetic Surgery Journal, 2023", doi: "10.1093/asj/sjad152" },
  { authors: "Ahn, et al.", title: "Efficacy and Safety of Penile Girth Enhancement Using Hyaluronic Acid Filler and the Clinical Impact on Ejaculation.", journal: "World Journal of Men's Health, 2021", doi: "10.5534/wjmh.210007" },
  { authors: "Kwak, et al.", title: "The effects of penile girth enhancement using injectable hyaluronic acid gel, a filler.", journal: "Journal of Sexual Medicine, 2011", doi: "10.1111/j.1743-6109.2010.01748.x" },
  { authors: "Kim, et al.", title: "Which Dermal Filler is Better for Penile Augmentation for Aesthetic Purposes? A Prospective, Single-Surgeon Study Based on Real-World Experience.", journal: "World Journal of Men's Health, 2025", doi: "10.5534/wjmh.240105" },
  { authors: "Fonseca e Querobino.", title: "Penile augmentation procedures: a systematic review and meta-analysis of techniques, materials, and safety outcomes.", journal: "Sexual Health, 2026", doi: "10.1071/SH26112" },
  { authors: "Demirleğen, et al.", title: "Changes in intravaginal ejaculatory latency time and ejaculatory function after hyaluronic acid penile shaft augmentation: a retrospective observational study.", journal: "Basic and Clinical Andrology, 2026", doi: "10.1186/s12610-026-00337-x" },
  { authors: "Pignanelli, et al.", title: "Complications and management of penile enhancement procedures.", journal: "Translational Andrology and Urology, 2025", doi: "10.21037/tau-23-519" },
  { authors: "Moon, et al.", title: "Penile Volume Augmentation With Hyaluronic Acid Fillers: Ultrasound Observation.", journal: "Plastic and Reconstructive Surgery Global Open, 2025", doi: "10.1097/GOX.0000000000007317" },
];

export default function EngrossamentoPeniano() {
  const whatsappUrl = getWhatsAppUrl({ page: "engrossamento-peniano" });
  const faqItems = [
    {
      question: "Qual é a diferença entre ácido hialurônico e outros preenchimentos?",
      answer:
        "O ácido hialurônico (AH) é biodegradável e pode ser dissolvido com hialuronidase. Diferentemente de preenchimentos permanentes como PMMA (polimetilmetacrilato), que foram banidos em vários países devido a complicações, o AH é reabsorvido naturalmente pelo corpo ao longo de 1 a 2 anos, em média. Isso permite ajustes ou reversão se necessário.",
    },
    {
      question: "Quanto tempo dura o resultado?",
      answer:
        "Os resultados do ácido hialurônico duram, em média, de 1 a 2 anos, dependendo do produto utilizado, da metabolização individual, do estilo de vida e da atividade física. Estudos clínicos mostram que a durabilidade pode variar conforme fatores como uso de dispositivos de vácuo ou atividade sexual intensa.",
    },
    {
      question: "Qual é o aumento de circunferência esperado?",
      answer:
        "Nos estudos publicados, o aumento médio de circunferência ficou entre 1,5 e 2,3 cm, com bastante variação de uma pessoa para outra (Boiko 2023; Ahn 2021). Não existe número fixo de sessões: o volume e as etapas são definidos a cada avaliação, conforme a evolução e o limite seguro do tecido. Na consulta, o Dr. Felipe de Bulhões explica o que é realista no seu caso.",
    },
    {
      question: "Existem complicações sérias?",
      answer:
        "Nos estudos com ácido hialurônico, as complicações foram em sua maioria locais e leves, como inchaço, dor, nódulos e deslocamento do produto. Num estudo com 125 homens tratados com ácido hialurônico, 7,2% tiveram algum efeito local e nenhum teve evento grave (Kim 2025). Uma revisão de 23 estudos encontrou taxa de complicações de cerca de 9% com ácido hialurônico, menor que a dos materiais permanentes (Fonseca 2026). Se for preciso, o produto pode ser dissolvido com hialuronidase.",
    },
    {
      question: "O procedimento é reversível?",
      answer:
        "Sim. O ácido hialurônico pode ser degradado pela enzima hialuronidase se necessário. Isso oferece uma vantagem significativa sobre preenchimentos permanentes, permitindo correção de resultados insatisfatórios.",
    },
    {
      question: "Qual é o nível de satisfação dos pacientes?",
      answer:
        "Num estudo que acompanhou 41 homens por 18 meses, a satisfação média foi de 3,71 (numa escala de 0 a 4) em 1 mês e de 3,34 em 18 meses; a dos parceiros foi de 3,65 em 1 mês e 3,38 em 18 meses (Kwak 2011). Num estudo com 125 homens tratados com ácido hialurônico, a satisfação com a aparência e com a vida sexual aumentou em 24 semanas (Kim 2025).",
    },
    {
      question: "Quem é candidato ideal para o procedimento?",
      answer:
        "Homens com preocupações estéticas sobre circunferência peniana, sem transtorno dismórfico corporal, com expectativas realistas e sem contraindicações médicas. Avaliação psicológica é recomendada. Homens com pênis de tamanho normal que desejam aumento cosmético são candidatos comuns.",
    },
    {
      question: "Há restrições de atividade após o procedimento?",
      answer:
        "Recomenda-se evitar atividade sexual por 4 semanas. Atividade física moderada pode ser retomada após 3 a 5 dias. Monitoramento de sinais de complicação (inchaço excessivo, infecção) é importante. Seguimento em 2 semanas e 1 mês é recomendado.",
    },
    {
      question: "Botox peniano ou preenchimento: qual é a diferença?",
      answer:
        "São procedimentos diferentes. O preenchimento com ácido hialurônico aumenta a circunferência (a espessura) do pênis. O botox peniano (toxina botulínica) não engrossa: ele relaxa o músculo de Dartos e diminui a retração do pênis no estado flácido, comum no frio ou no estresse. Os dois podem ser feitos isolados ou juntos, e a indicação é definida na consulta, depois do exame.",
    },
    {
      question: "O preenchimento aumenta o comprimento do pênis?",
      answer:
        "Não. O ácido hialurônico aumenta a circunferência. Com menos retração, o pênis pode parecer mais projetado em repouso, mas o comprimento em ereção não muda com o preenchimento.",
    },
    {
      question: "Quanto custa o engrossamento peniano?",
      answer:
        "O valor depende da quantidade de ácido hialurônico e do número de sessões indicados no exame, por isso é informado depois da consulta. A consulta particular com o Dr. Felipe de Bulhões custa R$ 850, com retorno em até 30 dias incluso; os detalhes estão em felipebulhoes.com/consulta.",
    },
    {
      question: "Onde fazer engrossamento peniano em São Paulo e Campinas?",
      answer:
        "O Dr. Felipe de Bulhões (CRM-SP 202291, RQE 146538) atende de forma particular na CULT Clinic (Rua do Rocio, 199, conjunto 81, Vila Olímpia), em São Paulo, e no Campinas Day Hospital (Av. Benjamin Constant, 1991, Cambuí). O agendamento pode ser feito pelo WhatsApp sem citar o procedimento.",
    },
  ];

  return (
    <>
      <FaviconInjector />
      <WhatsAppFloatingButton campaignName="engrossamento-peniano" />
      <EducationalLayout
      title="Engrossamento Peniano com Ácido Hialurônico"
      subtitle="Abordagem Segura e Reversível para Aumento de Circunferência Peniana"
      description="Guia completo sobre engrossamento peniano com ácido hialurônico: técnica, segurança, eficácia e resultados baseados em evidências científicas."
      metaTitle={getPageMetadata("/educativo/engrossamento-peniano").title}
      metaDescription={getPageMetadata("/educativo/engrossamento-peniano").description}
      medicalProcedure="Preenchimento peniano com ácido hialurônico"
      authorPortrait
      answerQuestion="Como é feito o engrossamento peniano?"
      answerLead="Com ácido hialurônico aplicado por cânula, sob anestesia local, em 30 a 45 minutos no consultório. Aumenta a espessura, não o comprimento."
      answerSummary="O engrossamento peniano com ácido hialurônico aumenta a circunferência (a espessura) do pênis, não o comprimento. É feito em consultório, com anestesia local e cânula, em cerca de 30 a 45 minutos; o efeito dura em média de 1 a 2 anos, varia conforme o produto e pode ser revertido com hialuronidase. A indicação depende de consulta com o urologista Dr. Felipe de Bulhões (CRM-SP 202291, RQE 146538), que atende em São Paulo (Vila Olímpia) e em Campinas."
    >
      <FAQSchema questions={faqItems} />
      {/* Aviso Importante e acesso rápido à página do procedimento */}
      <section className="py-12">
        <div className="container max-w-3xl space-y-8">
          <Alert className="rounded-none border-0 border-l border-[#8D7B6B] bg-[#FCFAF7] dark:border-[#A08E7E] dark:bg-white/5">
            <AlertCircle className="h-4 w-4" style={{ color: "#D8A5A5" }} />
            <AlertDescription className="text-left text-[#4A3A30] dark:text-[#E7E1DA]">
              <strong>Informação Importante:</strong> Este conteúdo é educativo. O engrossamento peniano com ácido hialurônico é um procedimento eletivo que deve ser realizado por urologista qualificado após avaliação clínica completa e consentimento informado.
            </AlertDescription>
          </Alert>

          {/* Banner de Acesso Rápido à Página Exclusiva com Atlas Anatômico */}
          <div className="rounded-md bg-[#2E2520] text-white p-6 flex flex-col items-start gap-6">
            <div className="min-w-0 flex-1">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#D9C58A] mb-2">
                <MapPin className="w-3.5 h-3.5" style={{ color: "#AFC1D0" }} aria-hidden="true" />
                Página Especial de Atendimento · SP e Campinas
              </span>
              <h3 className="text-lg font-serif font-normal tracking-[0.02em] text-white">
                Deseja ver o Atlas Anatômico Didático e agendar avaliação sigilosa?
              </h3>
              <p className="text-sm text-white/75 mt-2">
                Acesse nossa página completa sobre Preenchimento Peniano com Ácido Hialurônico com diagramas das camadas anatômicas, comparativo AH vs. PMMA e agendamento discreto.
              </p>
            </div>
            <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackWhatsAppClick("guia_engrossamento_banner")}
                className="inline-flex h-11 items-center justify-center gap-1.5 rounded-md bg-[#C9B6A3] px-4 text-xs font-semibold text-[#2E2520] transition-colors duration-200 hover:bg-[#E7E1DA] sm:text-sm"
              >
                <MessageCircle className="w-4 h-4" />
                Falar com a equipe pelo WhatsApp
              </a>
              <Link href="/preenchimento-peniano">
                <Button variant="outline" className="h-11 w-full border-white/40 bg-transparent px-4 text-xs font-semibold text-white hover:bg-white/10 hover:text-white sm:text-sm">
                  Ver Página do Procedimento
                  <ArrowRight className="w-4 h-4 ml-1.5" />
                </Button>
              </Link>
            </div>
          </div>

          {/* Introdução */}
          <Card className={GUIDE_CARD}>
            <CardHeader className="px-0">
              <h2 className={GUIDE_TITLE}>
                <span className={ICON_BOX} aria-hidden="true"><Users className="w-3.5 h-3.5" style={{ color: "#D8A5A5" }} /></span>
                O que é o engrossamento peniano com ácido hialurônico?
              </h2>
            </CardHeader>
            <CardContent className="px-0 space-y-4 text-left">
              <p>
                O engrossamento peniano com ácido hialurônico (AH) é um procedimento minimamente invasivo que surgiu como alternativa reversível para homens que desejam aumentar a circunferência peniana. Diferentemente de técnicas cirúrgicas tradicionais, que envolvem enxertos de pele ou transferência de gordura com riscos significativos, o <Link href="/preenchimento-peniano" className="underline hover:text-[#B87333]">preenchimento peniano com AH</Link> permite voltar logo à rotina e pode ser revertido. O resultado varia conforme a anatomia e o produto.
              </p>
              <p>
                A demanda por procedimentos de aumento peniano tem crescido, impulsionada por pressões sociais, padrões estéticos em evolução e maior conscientização sobre tratamentos disponíveis. A insatisfação com o tamanho do pênis pode afetar a autoconfiança, a vida sexual e a qualidade de vida, mesmo quando as medidas estão dentro do normal.
              </p>
              <p>
                Sociedades científicas como a Sexual Medicine Society of North America (SMSNA) e a European Association of Urology (EAU) reconhecem o ácido hialurônico como opção segura e eficaz quando aplicado por profissionais qualificados com protocolos adequados.
              </p>
            </CardContent>
          </Card>

          {/* Esquema das etapas: resume, em texto, o passo a passo descrito mais abaixo.
              Sem anatomia nem técnica em imagem. */}
          <div className="space-y-6">
            <h2 className={GUIDE_TITLE}>Quais são as etapas, da consulta ao retorno?</h2>
            <ol className="guide-steps">
              <li>
                <h3>Consulta e exame</h3>
                <p>História clínica, exame físico e conversa sobre expectativas e riscos.</p>
              </li>
              <li>
                <h3>Consentimento</h3>
                <p>Termo com o procedimento, os riscos, os benefícios e as alternativas.</p>
              </li>
              <li>
                <h3>Procedimento</h3>
                <p>No consultório, com anestesia local, em cerca de 30 a 45 minutos.</p>
              </li>
              <li>
                <h3>Retorno</h3>
                <p>Seguimento em 2 semanas e em 1 mês.</p>
              </li>
            </ol>
          </div>
        </div>
      </section>

      {/* Anatomia e Técnica */}
      <section className="py-12 bg-gray-50">
        <div className="container max-w-3xl">
          <Card className={GUIDE_CARD}>
            <CardHeader className="px-0">
              <h2 className={GUIDE_TITLE}>
                <span className={ICON_BOX} aria-hidden="true"><Shield className="w-3.5 h-3.5" style={{ color: "#D8A5A5" }} /></span>
                Onde o ácido hialurônico é aplicado no pênis?
              </h2>
            </CardHeader>
            <CardContent className="px-0 space-y-4 text-left">
              <p>
                O sucesso e a segurança do procedimento dependem de conhecimento profundo da anatomia peniana. O pênis é composto por várias camadas:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Pele:</strong> camada externa sensível
                </li>
                <li>
                  <strong>Fáscia de Dartos:</strong> camada muscular superficial
                </li>
                <li>
                  <strong>Fáscia de Buck:</strong> membrana fibrosa que envolve os corpos cavernosos
                </li>
                <li>
                  <strong>Túnica Albugínea:</strong> membrana que envolve os corpos cavernosos
                </li>
                <li>
                  <strong>Estruturas Neurovasculares:</strong> veias dorsais, artérias e nervo dorsal (críticas para evitar)
                </li>
              </ul>
              <p>
                O ácido hialurônico é injetado no plano entre a fáscia de Dartos e a fáscia de Buck, evitando estruturas críticas. O Dr. Felipe de Bulhões usa cânula e ultrassom para avaliar o plano onde o gel é colocado. Duas pontas de entrada são criadas na base do pênis (posições 10h e 2h), permitindo distribuição uniforme do preenchimento através de técnica de leque.
              </p>
              <p>
                Após a injeção, o médico modela o gel com as mãos para distribuir o produto. Depois, orienta uma massagem de modelagem suave, em geral por cerca de um mês. O tempo e a forma variam de paciente para paciente.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Eficácia Clínica */}
      <section className="py-12 bg-white">
        <div className="container max-w-3xl">
          <Card className={GUIDE_CARD}>
            <CardHeader className="px-0">
              <h2 className={GUIDE_TITLE}>
                <span className={ICON_BOX} aria-hidden="true"><CheckCircle className="w-3.5 h-3.5" style={{ color: "#B7C0A1" }} /></span>
                Quanto aumenta a circunferência nos estudos?
              </h2>
            </CardHeader>
            <CardContent className="px-0 space-y-4 text-left">
              <div className={NOTE_BOX}>
                <h4 className="font-semibold text-[#2E2520] dark:text-[#F7F5F2] mb-3">Resultados de Estudos Clínicos:</h4>
                <ul className="space-y-2 text-sm">
                  <li>
                    <strong>Aumento de Circunferência:</strong> 1,5 a 2,3 cm em média nos estudos (Boiko 2023, com 132 homens; Ahn 2021, ensaio randomizado). É média de estudo, não previsão para cada caso.
                  </li>
                  <li>
                    <strong>Durabilidade:</strong> num estudo de 18 meses, a circunferência medida em 1 mês se manteve até o fim do acompanhamento (Kwak 2011). Na prática, a duração é em média de 1 a 2 anos e varia conforme o produto
                  </li>
                  <li>
                    <strong>Satisfação do Paciente:</strong> 3,71 ± 0,46 (escala 0-4) em 1 mês; 3,34 ± 0,53 em 18 meses (Kwak 2011)
                  </li>
                  <li>
                    <strong>Satisfação do Parceiro:</strong> 3,65 ± 0,48 em 1 mês; 3,38 ± 0,49 em 18 meses (Kwak 2011)
                  </li>
                </ul>
              </div>
              <p>
                Um estudo prospectivo com 301 homens comparou três tipos de preenchedor. Nos 125 que receberam ácido hialurônico, 7,2% tiveram algum efeito local, nenhum teve evento grave e a satisfação aumentou em 24 semanas (Kim 2025).
              </p>
              <p>
                Um relato de caso com ultrassom mostrou o produto no plano entre a fáscia de Dartos e a fáscia de Buck, que é onde ele deve ficar (Moon 2025).
              </p>
              <ul className="space-y-1 text-xs text-gray-600 dark:text-gray-400">
                {EVIDENCE_REFERENCES.map((ref) => (
                  <li key={ref.doi}>
                    • <strong>{ref.authors}</strong> {ref.title} {ref.journal}.{" "}
                    <a href={`https://doi.org/${ref.doi}`} target="_blank" rel="noopener noreferrer" className="underline">
                      DOI
                    </a>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Segurança */}
      <section className="py-12 bg-gray-50">
        <div className="container max-w-3xl">
          <Card className={GUIDE_CARD}>
            <CardHeader className="px-0">
              <h2 className={GUIDE_TITLE}>
                <span className={ICON_BOX} aria-hidden="true"><Shield className="w-3.5 h-3.5" style={{ color: "#D8A5A5" }} /></span>
                Quais são os riscos e as complicações?
              </h2>
            </CardHeader>
            <CardContent className="px-0 space-y-4 text-left">
              <div className={`${NOTE_BOX} ${ALERT_MARK}`}>
                <h4 className="font-semibold text-[#2E2520] dark:text-[#F7F5F2] mb-3">Complicações Relatadas nos Estudos:</h4>
                <ul className="space-y-2 text-sm text-[#4A3A30] dark:text-[#E7E1DA]">
                  <li>
                    <strong>Efeitos locais:</strong> 7,2% dos 125 homens tratados com ácido hialurônico, sem evento grave ou sistêmico (Kim 2025)
                  </li>
                  <li>
                    <strong>Revisão de 23 estudos:</strong> cerca de 9% de complicações com ácido hialurônico, numericamente a menor entre os materiais comparados, em comparação indireta (Fonseca 2026)
                  </li>
                  <li>
                    <strong>Estudo com 40 homens:</strong> 22,5% tiveram algum efeito (inchaço, dor, nódulo ou deslocamento do produto); um caso precisou de pequena correção cirúrgica (Demirleğen 2026)
                  </li>
                  <li>
                    <strong>Acompanhamento de 18 meses:</strong> nenhum sinal inflamatório nem reação adversa grave em 41 homens (Kwak 2011)
                  </li>
                </ul>
              </div>
              <p>
                <strong>Importante:</strong> as taxas variam bastante de um estudo para outro, conforme a técnica, o volume e o tempo de acompanhamento. Os problemas mais descritos com o ácido hialurônico são deslocamento do produto, nódulos e infecção, e o tratamento inclui massagem, compressas, antibiótico quando há infecção e hialuronidase, a enzima que dissolve o preenchimento (Pignanelli 2025).
              </p>
              <p>
                Diferentemente de preenchimentos permanentes como PMMA, que foram banidos em vários países, o AH oferece biocompatibilidade superior, menor risco de reações inflamatórias crônicas e possibilidade de ajuste ou remoção.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Vantagens e Desvantagens */}
      <section className="py-12 bg-white">
        <div className="container max-w-3xl">
          <div className="grid md:grid-cols-2 gap-x-10 gap-y-12">
            <Card className={GUIDE_CARD}>
              <CardHeader className="px-0">
                <h2 className={GUIDE_TITLE}>Quais são as vantagens do ácido hialurônico?</h2>
              </CardHeader>
              <CardContent className="px-0 space-y-4">
                <div className="flex gap-3">
                  <span className={ICON_BOX} aria-hidden="true"><Check className="w-3.5 h-3.5" style={{ color: "#B7C0A1" }} /></span>
                  <div>
                    <p className="font-semibold">Reversível</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Pode ser degradado com hialuronidase se necessário</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <span className={ICON_BOX} aria-hidden="true"><Check className="w-3.5 h-3.5" style={{ color: "#B7C0A1" }} /></span>
                  <div>
                    <p className="font-semibold">Eventos graves foram raros nos estudos</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Inchaço, nódulo e deslocamento do produto podem acontecer</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <span className={ICON_BOX} aria-hidden="true"><Check className="w-3.5 h-3.5" style={{ color: "#B7C0A1" }} /></span>
                  <div>
                    <p className="font-semibold">Minimamente Invasivo</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Sem cicatrizes, recuperação rápida</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <span className={ICON_BOX} aria-hidden="true"><Check className="w-3.5 h-3.5" style={{ color: "#B7C0A1" }} /></span>
                  <div>
                    <p className="font-semibold">Resultados Naturais</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Aparência natural quando aplicado no plano correto</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <span className={ICON_BOX} aria-hidden="true"><Check className="w-3.5 h-3.5" style={{ color: "#B7C0A1" }} /></span>
                  <div>
                    <p className="font-semibold">Ajustável</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Múltiplas sessões para resultado gradual</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className={GUIDE_CARD}>
              <CardHeader className="px-0">
                <h2 className={GUIDE_TITLE}>Quais são as limitações?</h2>
              </CardHeader>
              <CardContent className="px-0 space-y-4">
                <div className="flex gap-3">
                  <span className={ICON_BOX} aria-hidden="true"><AlertCircle className="w-3.5 h-3.5" style={{ color: "#D8A5A5" }} /></span>
                  <div>
                    <p className="font-semibold">Temporário</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Dura em média de 1 a 2 anos; requer manutenção</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <span className={ICON_BOX} aria-hidden="true"><AlertCircle className="w-3.5 h-3.5" style={{ color: "#D8A5A5" }} /></span>
                  <div>
                    <p className="font-semibold">Sensibilidade</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Não há relato de perda importante, mas a sensibilidade ao toque na haste pode diminuir um pouco (Kwak 2011)</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <span className={ICON_BOX} aria-hidden="true"><AlertCircle className="w-3.5 h-3.5" style={{ color: "#D8A5A5" }} /></span>
                  <div>
                    <p className="font-semibold">Custo</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Procedimento eletivo; múltiplas sessões necessárias</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <span className={ICON_BOX} aria-hidden="true"><AlertCircle className="w-3.5 h-3.5" style={{ color: "#D8A5A5" }} /></span>
                  <div>
                    <p className="font-semibold">Pesquisa Limitada</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Dados de longo prazo ainda em desenvolvimento</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <span className={ICON_BOX} aria-hidden="true"><AlertCircle className="w-3.5 h-3.5" style={{ color: "#D8A5A5" }} /></span>
                  <div>
                    <p className="font-semibold">Requer Especialista</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Deve ser realizado por urologista qualificado</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <span className={ICON_BOX} aria-hidden="true"><AlertCircle className="w-3.5 h-3.5" style={{ color: "#D8A5A5" }} /></span>
                  <div>
                    <p className="font-semibold">Não Aumenta Comprimento</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Apenas circunferência é aumentada</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Candidatos Ideais */}
      <section className="py-12 bg-gray-50">
        <div className="container max-w-3xl">
          <Card className={GUIDE_CARD}>
            <CardHeader className="px-0">
              <h2 className={GUIDE_TITLE}>
                <span className={ICON_BOX} aria-hidden="true"><Users className="w-3.5 h-3.5" style={{ color: "#D8A5A5" }} /></span>
                Quem pode fazer engrossamento peniano?
              </h2>
            </CardHeader>
            <CardContent className="px-0 space-y-4 text-left">
              <p>
                Nem todos os homens são candidatos ideais para engrossamento peniano com ácido hialurônico. Avaliação cuidadosa é essencial:
              </p>
              <div className={`${NOTE_BOX} space-y-3`}>
                <div>
                  <h4 className="flex items-center gap-2 font-semibold text-[#2E2520] dark:text-[#F7F5F2] mb-2">
                    <span className={ICON_BOX} aria-hidden="true"><Check className="w-3.5 h-3.5" style={{ color: "#B7C0A1" }} /></span>
                    Candidatos Apropriados:
                  </h4>
                  <ul className="list-disc list-inside space-y-1 text-sm text-[#4A3A30] dark:text-[#E7E1DA]">
                    <li>Homens com pênis de tamanho normal que desejam aumento cosmético</li>
                    <li>Preocupação estética genuína com circunferência peniana</li>
                    <li>Expectativas realistas sobre resultados</li>
                    <li>Sem transtorno dismórfico corporal</li>
                    <li>Sem contraindicações médicas</li>
                    <li>Capacidade de seguir protocolos pós-procedimento</li>
                  </ul>
                </div>
              </div>
              <div className={`${NOTE_BOX} ${ALERT_MARK} space-y-3`}>
                <div>
                  <h4 className="flex items-center gap-2 font-semibold text-[#2E2520] dark:text-[#F7F5F2] mb-2">
                    <span className={ICON_BOX} aria-hidden="true"><X className="w-3.5 h-3.5" style={{ color: "#D8A5A5" }} /></span>
                    Contraindicações:
                  </h4>
                  <ul className="list-disc list-inside space-y-1 text-sm text-[#4A3A30] dark:text-[#E7E1DA]">
                    <li>Transtorno dismórfico corporal ou body dysmorphic disorder (BDD)</li>
                    <li>Síndrome do pênis pequeno percebido (sem base objetiva)</li>
                    <li>Micropênis verdadeiro (requer avaliação endócrina)</li>
                    <li>Infecção ativa ou inflamação peniana</li>
                    <li>Histórico de complicações com preenchimentos</li>
                    <li>Expectativas irrealistas ou motivação inadequada</li>
                  </ul>
                </div>
              </div>
              <p>
                <strong>Avaliação Psicológica:</strong> Recomenda-se avaliação psicológica para descartar transtorno dismórfico corporal, que afeta 1-2% da população e não se beneficia de procedimentos estéticos.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Procedimento */}
      <section className="py-12 bg-white">
        <div className="container max-w-3xl">
          <Card className={GUIDE_CARD}>
            <CardHeader className="px-0">
              <h2 className={GUIDE_TITLE}>
                <span className={ICON_BOX} aria-hidden="true"><Clock className="w-3.5 h-3.5" style={{ color: "#B7C0A1" }} /></span>
                O que acontece no dia do procedimento?
              </h2>
            </CardHeader>
            <CardContent className="px-0 space-y-4 text-left">
              <div className="space-y-6">
                <div className="border-l border-[#C9B6A3] pl-4">
                  <h4 className="font-semibold mb-2">1. Avaliação Inicial</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Consulta com urologista para história clínica, exame físico e avaliação psicológica. Discussão de expectativas, resultados realistas e possíveis complicações.
                  </p>
                </div>
                <div className="border-l border-[#C9B6A3] pl-4">
                  <h4 className="font-semibold mb-2">2. Consentimento Informado</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Assinatura de termo de consentimento detalhando procedimento, riscos, benefícios e alternativas.
                  </p>
                </div>
                <div className="border-l border-[#C9B6A3] pl-4">
                  <h4 className="font-semibold mb-2">3. Anestesia</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Anestesia local com lidocaína (geralmente sem sedação). O procedimento é realizado em consultório.
                  </p>
                </div>
                <div className="border-l border-[#C9B6A3] pl-4">
                  <h4 className="font-semibold mb-2">4. Injeção de Ácido Hialurônico</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Aplicação do ácido hialurônico por cânula, em dois pontos de entrada (10h e 2h), com técnica de leque e ultrassom para avaliar o plano entre as fáscias. O volume é definido na avaliação.
                  </p>
                </div>
                <div className="border-l border-[#C9B6A3] pl-4">
                  <h4 className="font-semibold mb-2">5. Moldagem e Contorno</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Moldagem manual pós-injeção para otimizar distribuição e contorno natural.
                  </p>
                </div>
                <div className="border-l border-[#C9B6A3] pl-4">
                  <h4 className="font-semibold mb-2">6. Protocolo Pós-Procedimento</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Massagem de modelagem suave, orientada pelo médico, em geral por cerca de um mês. Monitoramento de edema e complicações. Seguimento em 2 semanas e 1 mês.
                  </p>
                </div>
              </div>
              <p className={`mt-4 text-sm ${NOTE_BOX}`}>
                <strong>Duração:</strong> Procedimento típico dura 30-45 minutos. Paciente pode retornar às atividades normais imediatamente, com restrição de atividade sexual por 4 semanas.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Cuidados Pós-Procedimento */}
      <section className="py-12 bg-gray-50">
        <div className="container max-w-3xl">
          <Card className={GUIDE_CARD}>
            <CardHeader className="px-0">
              <h2 className={GUIDE_TITLE}>Quais são os cuidados depois do procedimento?</h2>
            </CardHeader>
            <CardContent className="px-0 space-y-4 text-left">
              <div className="grid md:grid-cols-2 gap-4">
                <div className={NOTE_BOX}>
                  <h4 className="flex items-center gap-2 font-semibold text-[#2E2520] dark:text-[#F7F5F2] mb-3">
                    <span className={ICON_BOX} aria-hidden="true"><Check className="w-3.5 h-3.5" style={{ color: "#B7C0A1" }} /></span>
                    Recomendações
                  </h4>
                  <ul className="space-y-2 text-sm">
                    <li>• Fazer a massagem de modelagem suave como o médico orientou, em geral por cerca de um mês</li>
                    <li>• Aplicar gelo nos primeiros 2-3 dias</li>
                    <li>• Manter higiene adequada</li>
                    <li>• Monitorar sinais de infecção</li>
                    <li>• Seguimento em 2 semanas e 1 mês</li>
                    <li>• Relatar qualquer complicação</li>
                  </ul>
                </div>
                <div className={`${NOTE_BOX} ${ALERT_MARK}`}>
                  <h4 className="flex items-center gap-2 font-semibold text-[#2E2520] dark:text-[#F7F5F2] mb-3">
                    <span className={ICON_BOX} aria-hidden="true"><X className="w-3.5 h-3.5" style={{ color: "#D8A5A5" }} /></span>
                    Evitar
                  </h4>
                  <ul className="space-y-2 text-sm">
                    <li>• Atividade sexual por 4 semanas</li>
                    <li>• Atividade física intensa por 7 dias</li>
                    <li>• Banhos quentes nos primeiros 3 dias</li>
                    <li>• Uso de sauna ou piscina por 1 semana</li>
                    <li>• Manipular a área além da massagem orientada</li>
                    <li>• Dispositivos de vácuo por 2 semanas</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-12 bg-white">
        <div className="container max-w-3xl">
          <Card className={GUIDE_CARD}>
            <CardHeader className="px-0">
              <h2 className={GUIDE_TITLE}>Perguntas frequentes sobre engrossamento peniano</h2>
            </CardHeader>
            <CardContent className="px-0">
              <div className="border-b border-[#E7E1DA] dark:border-white/15">
                {faqItems.map((item, index) => (
                  <details key={index} className="group border-t border-[#E7E1DA] py-4 dark:border-white/15">
                    <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-4 font-semibold text-[#2E2520] dark:text-[#F7F5F2]">
                      <h3 className="inline font-sans text-base font-semibold">{item.question}</h3>
                      <span className="ml-2 shrink-0 text-xs text-[#8D7B6B] transition-transform duration-200 group-open:rotate-180" aria-hidden="true">▼</span>
                    </summary>
                    <p className="mt-3 text-sm text-gray-700 dark:text-gray-300 text-left">{item.answer}</p>
                  </details>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Veja também e referências */}
      <section className="py-12 bg-gray-50">
        <div className="container max-w-3xl space-y-12">
          <nav aria-label="Veja também" className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <Link href="/estetica-intima-masculina" className="underline text-[#1C3D5A] hover:text-[#B87333]">
              Botox peniano e estética íntima masculina
            </Link>
            <Link href="/preenchimento-peniano" className="underline text-[#1C3D5A] hover:text-[#B87333]">
              Preenchimento peniano em São Paulo e Campinas
            </Link>
            <Link href="/consulta" className="underline text-[#1C3D5A] hover:text-[#B87333]">
              Valor e reserva da consulta
            </Link>
          </nav>

          {/* Referências */}
          <Card className={GUIDE_CARD}>
            <CardHeader className="px-0">
              <h2 className={GUIDE_TITLE}>Referências científicas</h2>
            </CardHeader>
            <CardContent className="px-0 space-y-4 text-sm">
              <div className="border-l border-[#C9B6A3] pl-4">
                <p className="font-semibold">1. Pearlman AM, et al.</p>
                <p className="text-gray-600 dark:text-gray-400">
                  "OFFICE & SURGICAL TECHNOLOGIES The Evolving Landscape of Penile Girth Enhancement." AUANews, August 2024.
                </p>
              </div>
              <div className="border-l border-[#C9B6A3] pl-4">
                <p className="font-semibold">2. Moon KY, et al.</p>
                <p className="text-gray-600 dark:text-gray-400">
                  "Penile Volume Augmentation With Hyaluronic Acid Fillers: Ultrasound Observation." Plastic and Reconstructive Surgery Global Open, 2025;13(12):e7317.
                </p>
              </div>
              <div className="border-l border-[#C9B6A3] pl-4">
                <p className="font-semibold">3. Tardelli F.</p>
                <p className="text-gray-600 dark:text-gray-400">
                  "Penile Filling with Hyaluronic Acid – Where Are We?" Ralph E. Hopkins Urology Seminar, February 2025.
                </p>
              </div>
              <div className="border-l border-[#C9B6A3] pl-4">
                <p className="font-semibold">4. Sexual Medicine Society of North America (SMSNA)</p>
                <p className="text-gray-600 dark:text-gray-400">
                  Diretrizes sobre procedimentos de aumento peniano e recomendações de segurança.
                </p>
              </div>
              <div className="border-l border-[#C9B6A3] pl-4">
                <p className="font-semibold">5. European Association of Urology (EAU)</p>
                <p className="text-gray-600 dark:text-gray-400">
                  Posicionamento sobre procedimentos de aumento peniano e preenchimentos.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* CTA */}
          <Alert className="rounded-none border-0 border-l border-[#8D7B6B] bg-[#FCFAF7] dark:border-[#A08E7E] dark:bg-white/5">
            <AlertCircle className="h-4 w-4" style={{ color: "#AFC1D0" }} />
            <AlertDescription className="text-[#4A3A30] dark:text-[#E7E1DA] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <span>
                <strong>Tem dúvidas?</strong> Agende uma consulta com o Dr. Felipe de Bulhões para discussão personalizada sobre{" "}
                <Link href="/preenchimento-peniano-sao-paulo" className="underline font-semibold hover:text-[#B87333]">
                  preenchimento peniano na Vila Olímpia, em São Paulo
                </Link>
                . Avaliação completa e consentimento informado são essenciais.
              </span>
              <Link href="/preenchimento-peniano" className="shrink-0">
                <Button className="bg-[#4A3A30] hover:bg-[#2E2520] text-white text-xs h-11 px-4">
                  Ver a página do procedimento
                  <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                </Button>
              </Link>
            </AlertDescription>
          </Alert>
        </div>
      </section>
    </EducationalLayout>
    </>
  );
}
