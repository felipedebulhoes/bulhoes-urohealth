/*
 * Páginas locais, escritas para quem busca dentro da cidade:
 *  - /urologista-sao-paulo
 *  - /preenchimento-peniano-sao-paulo
 *  - /disfuncao-eretil-campinas
 *  - /urologista-campinas
 *
 * As páginas gerais (/preenchimento-peniano, /local/...) explicam o assunto e
 * cada consultório; estas respondem "onde, como agendar e quanto custa a
 * consulta em São Paulo" e levam para elas. Sem promessa de resultado
 * (CFM 2.336/2023). Valores iguais aos da página /consulta.
 */
import type { ReactNode } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import {
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  CreditCard,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Stethoscope,
  Video,
} from "lucide-react";
import PageBreadcrumbs from "@/components/PageBreadcrumbs";
import InternalHeader from "@/components/InternalHeader";
import Footer from "@/components/Footer";
import MobileBottomBar from "@/components/MobileBottomBar";
import { FAQSchema, MedicalPageSchema } from "@/components/SchemaMarkup";
import { usePageMeta } from "@/hooks/usePageMeta";
import { trackWhatsAppClick } from "@/lib/analytics";
import { getWhatsAppUrl } from "@/lib/tracking";
import { getPageMetadata } from "@shared/pageMetadata";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45 } },
};

const SP_PLACES = [
  {
    name: "CULT Clinic Vila Olímpia",
    address: "Rua do Rocio, 199, conjunto 81, 8º andar · Vila Olímpia, São Paulo - SP",
    access: "Consultas às segundas e quartas, das 14h às 20h.",
    href: "/local/cult-med-vila-olimpia",
    map: "https://maps.google.com/?q=Rua+do+Rocio,+199,+Vila+Ol%C3%ADmpia,+S%C3%A3o+Paulo",
  },
];

interface Faq {
  question: string;
  answer: string;
}

function Section({ title, children, muted = false }: { title: string; children: ReactNode; muted?: boolean }) {
  return (
    <section className={`py-12 lg:py-14 ${muted ? "bg-[#F7F5F2] dark:bg-card" : ""}`}>
      <motion.div
        className="container max-w-4xl"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={fadeUp}
      >
        <h2 className="text-2xl lg:text-3xl font-serif text-[#2E2520] dark:text-foreground mb-6">{title}</h2>
        {children}
      </motion.div>
    </section>
  );
}

function IconBadge({ children }: { children: ReactNode }) {
  return (
    <div className="w-7 h-7 rounded-md bg-[#B87333]/15 flex items-center justify-center shrink-0">{children}</div>
  );
}

function PlacesGrid({ places = SP_PLACES }: { places?: typeof SP_PLACES }) {
  return (
    <div className="grid sm:grid-cols-2 gap-4">
      {places.map((place) => (
        <div key={place.name} className="rounded-xl border border-[#2E2520]/10 bg-white dark:bg-card p-5">
          <div className="flex items-center gap-2 mb-2">
            <IconBadge>
              <MapPin className="w-3.5 h-3.5" style={{ color: "#AFC1D0" }} />
            </IconBadge>
            <h3 className="font-semibold text-[#2E2520] dark:text-foreground">{place.name}</h3>
          </div>
          <p className="text-sm text-[#4A3A30] dark:text-foreground/80">{place.address}</p>
          <div className="mt-2 flex items-center gap-2 text-sm text-[#64748B]">
            <IconBadge>
              <Clock className="w-3.5 h-3.5" style={{ color: "#B7C0A1" }} />
            </IconBadge>
            {place.access}
          </div>
          <div className="mt-3 flex flex-wrap gap-x-5 text-sm font-medium">
            <Link href={place.href} className="inline-block py-2 text-[#4A3A30] underline underline-offset-4 hover:text-[#2E2520]">
              Ver o consultório
            </Link>
            <a
              href={place.map}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block py-2 text-[#4A3A30] underline underline-offset-4 hover:text-[#2E2520]"
            >
              Abrir no Google Maps
            </a>
          </div>
        </div>
      ))}
    </div>
  );
}

function FaqList({ items }: { items: Faq[] }) {
  return (
    <div className="space-y-3">
      {items.map((item) => (
        <details key={item.question} className="group rounded-xl border border-[#2E2520]/10 bg-white dark:bg-card p-5">
          <summary className="cursor-pointer list-none font-semibold text-[#2E2520] dark:text-foreground flex items-start justify-between gap-4">
            {item.question}
            <ChevronRight className="w-4 h-4 mt-1 shrink-0 transition-transform motion-reduce:transition-none group-open:rotate-90" />
          </summary>
          <p className="mt-3 text-base leading-relaxed text-[#4A3A30] dark:text-foreground/80">{item.answer}</p>
        </details>
      ))}
    </div>
  );
}

function DoctorCard({
  text,
  alt = "Dr. Felipe de Bulhões, urologista em São Paulo",
}: {
  text: string;
  alt?: string;
}) {
  return (
    <div className="flex items-start gap-4 rounded-xl border border-[#2E2520]/10 bg-white dark:bg-card p-5">
      <img
        src="/manus-storage/instagram_profile_bc867e99_9d4bb2af.webp"
        alt={alt}
        width={64}
        height={64}
        loading="lazy"
        className="h-16 w-16 shrink-0 rounded-full border border-[#C9B6A3] object-cover"
        onError={(event) => {
          event.currentTarget.style.display = "none";
        }}
      />
      <div>
        <p className="font-semibold text-[#2E2520] dark:text-foreground">Dr. Felipe de Bulhões</p>
        <p className="text-sm text-[#4A3A30] dark:text-foreground/70">
          Urologista · CRM-SP 202291 · RQE 146538 (Urologia) · RQE 114019 (Cirurgia Geral)
        </p>
        <p className="mt-2 text-base leading-relaxed text-[#4A3A30] dark:text-foreground/70">{text}</p>
        <Link href="/sobre" className="inline-block py-3 text-sm font-medium text-[#4A3A30] underline underline-offset-4 hover:text-[#2E2520]">
          Conheça o médico
        </Link>
      </div>
    </div>
  );
}

function Hero({
  eyebrow,
  title,
  lead,
  whatsappUrl,
  whatsappLabel,
  trackId,
}: {
  eyebrow: string;
  title: string;
  lead: string;
  whatsappUrl: string;
  whatsappLabel: string;
  trackId: string;
}) {
  return (
    <section className="bg-[#2E2520] text-white pt-8 pb-14 lg:pt-12 lg:pb-16">
      <div className="container max-w-4xl">
        <PageBreadcrumbs className="mb-7" />
        <motion.div initial={{ y: 8 }} animate={{ y: 0 }} transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}>
          <div className="mb-4 flex items-center gap-3">
            <span aria-hidden="true" className="h-px w-10 bg-[#C9B6A3]" />
            <span className="font-sans text-[12px] font-medium uppercase tracking-[0.24em] text-[#C9B6A3]">{eyebrow}</span>
          </div>
          <h1 className="mb-4 font-serif text-[1.625rem] font-normal leading-[1.2] [text-wrap:balance] sm:text-4xl lg:text-5xl">{title}</h1>
          <p className="text-white/85 text-lg leading-relaxed max-w-3xl">{lead}</p>
          <p className="mt-4 text-sm text-white/60">Dr. Felipe de Bulhões · CRM-SP 202291 · RQE 146538</p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <a
              href={whatsappUrl}
              onClick={() => trackWhatsAppClick(`${trackId}_hero`)}
              target="_blank"
              rel="noopener noreferrer"
              className="schedule-cta schedule-cta--primary inline-flex min-h-12 items-center justify-center gap-2 rounded-lg px-6 font-semibold"
            >
              <MessageCircle className="w-4 h-4" />
              {whatsappLabel}
            </a>
            <Link
              href="/consulta"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-white/30 px-6 font-semibold text-white transition-colors hover:bg-white/10"
            >
              <Calendar className="w-4 h-4" />
              Valor e reserva da consulta
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// /urologista-sao-paulo
// ---------------------------------------------------------------------------

const UROLOGY_TOPICS = [
  { label: "Próstata: PSA, exame e próstata aumentada", href: "/saude-da-prostata" },
  { label: "Pedra no rim e cólica renal", href: "/litotripsia-calculo-renal" },
  { label: "Vasectomia sem bisturi", href: "/vasectomia-sem-bisturi" },
  { label: "Ereção, ejaculação e testosterona", href: "/andrologia-performance-masculina" },
  { label: "Estética íntima e preenchimento peniano", href: "/preenchimento-peniano-sao-paulo" },
  { label: "Infecção urinária", href: "/educativo/infeccao-urinaria" },
  { label: "Incontinência e exame urodinâmico", href: "/avaliacao-urodinamica" },
  { label: "Câncer de próstata, bexiga, rim e testículo", href: "/uro-oncologia" },
  { label: "Cirurgia robótica e minimamente invasiva", href: "/cirurgia-robotica-urologia" },
  { label: "Fertilidade e varicocele", href: "/educativo/varicocele" },
];

// Os mesmos fatos da consulta valem para São Paulo e Campinas.
const CONSULT_FACTS = [
  { icon: Clock, color: "#B7C0A1", text: "Cerca de 1 hora com o Dr. Felipe de Bulhões, sem pressa para ouvir a sua história." },
  { icon: Stethoscope, color: "#AFC1D0", text: "Exame físico quando indicado e explicação clara das opções." },
  { icon: CheckCircle2, color: "#D9C58A", text: "Retorno em até 30 dias incluso, para ver os exames pedidos." },
  { icon: CreditCard, color: "#D5B18D", text: "R$ 1.000, com sinal de R$ 300 para reservar. Pix ou cartão." },
];

const UROLOGY_FAQ: Faq[] = [
  {
    question: "Onde o Dr. Felipe de Bulhões atende em São Paulo?",
    answer:
      "No consultório particular da CULT Clinic, na Rua do Rocio, 199, conjunto 81, 8º andar, Vila Olímpia, às segundas e quartas. Também há teleconsulta por vídeo e atendimento em Campinas.",
  },
  {
    question: "Quanto custa a consulta com urologista particular?",
    answer:
      "A consulta custa R$ 1.000, presencial ou por vídeo. Na presencial, o sinal de R$ 300 reserva o horário e os R$ 700 restantes são pagos no dia, por Pix ou cartão. O retorno em até 30 dias para ver os exames está incluso.",
  },
  {
    question: "Atende convênio?",
    answer:
      "O atendimento é particular. Você recebe recibo para pedir reembolso ao seu plano; vale perguntar antes ao plano quanto ele reembolsa por consulta com urologista.",
  },
  {
    question: "Quanto tempo dura a consulta?",
    answer:
      "Cerca de 1 hora, com conversa detalhada, exame físico quando indicado e explicação das opções de tratamento, com pedido de exames se for preciso.",
  },
  {
    question: "Com que idade o homem deve ir ao urologista?",
    answer:
      "Não é só depois dos 45. Dúvidas sobre ereção, ejaculação, fertilidade, vasectomia, dor ou alteração na urina são motivo de consulta em qualquer idade. A partir dos 45 a 50 anos entra também a conversa sobre a próstata e o PSA.",
  },
  {
    question: "Como agendar?",
    answer:
      "Pelo WhatsApp (11) 98112-4455, só mensagens, ou pela página de consulta, onde é possível pagar o sinal e reservar o horário.",
  },
];

export function UrologistaSaoPaulo() {
  const meta = getPageMetadata("/urologista-sao-paulo");
  usePageMeta({ title: meta.title, description: meta.description });
  const whatsappUrl = getWhatsAppUrl({
    page: "urologista-sao-paulo",
    customMessage: "Olá! Vi a página do urologista em São Paulo e gostaria de agendar uma consulta com o Dr. Felipe de Bulhões.",
  });

  return (
    <div className="min-h-screen bg-white dark:bg-background">
      <InternalHeader ctaHref="/consulta" />
      <MedicalPageSchema title={meta.title} description={meta.description} path="/urologista-sao-paulo" />
      <FAQSchema questions={UROLOGY_FAQ} />
      <Hero
        eyebrow="Atendimento particular · São Paulo"
        title="Urologista em São Paulo"
        lead="O Dr. Felipe de Bulhões atende na capital na CULT Clinic, na Vila Olímpia. A consulta é particular, dura cerca de 1 hora e inclui o retorno para ver os exames."
        whatsappUrl={whatsappUrl}
        whatsappLabel="Agendar pelo WhatsApp"
        trackId="urologista_sp"
      />

      <Section title="Onde fica o consultório em São Paulo?">
        <PlacesGrid />
        <div className="mt-4 flex items-center gap-2 text-sm text-[#64748B]">
          <IconBadge>
            <Video className="w-3.5 h-3.5" style={{ color: "#B7C0A1" }} />
          </IconBadge>
          Mora longe ou fora de São Paulo? A consulta também pode ser feita por vídeo, para todo o Brasil.
        </div>
      </Section>

      <Section title="O que o urologista trata na consulta?" muted>
        <div className="grid sm:grid-cols-2 gap-3">
          {UROLOGY_TOPICS.map((topic) => (
            <Link
              key={topic.href}
              href={topic.href}
              className="group flex items-center gap-3 rounded-lg border border-[#2E2520]/10 bg-white dark:bg-card p-4 hover:border-[#B87333]/40 transition-colors"
            >
              <div className="w-7 h-7 rounded-md bg-[#B87333]/15 group-hover:bg-[#B87333]/25 transition-colors flex items-center justify-center shrink-0">
                <Stethoscope className="w-3.5 h-3.5" style={{ color: "#D9C58A" }} />
              </div>
              <span className="text-sm text-[#2E2520] dark:text-foreground">{topic.label}</span>
            </Link>
          ))}
        </div>
      </Section>

      <Section title="Como é a consulta com o urologista?">
        <div className="grid sm:grid-cols-2 gap-4 mb-6">
          {CONSULT_FACTS.map(({ icon: Icon, color, text }) => (
            <div key={text} className="flex items-start gap-3">
              <IconBadge>
                <Icon className="w-3.5 h-3.5" style={{ color }} />
              </IconBadge>
              <p className="text-base leading-relaxed text-[#4A3A30] dark:text-foreground/80">{text}</p>
            </div>
          ))}
        </div>
        <DoctorCard text="Membro Titular do Colégio Brasileiro de Cirurgiões e membro da Sociedade Brasileira de Urologia. Formação no Instituto D'Or de Ensino e Pesquisa, em São Paulo." />
        <div className="mt-5 flex flex-wrap gap-x-6 text-sm font-medium">
          <Link href="/primeira-consulta" className="inline-block py-2 text-[#4A3A30] underline underline-offset-4">
            O que levar na primeira consulta
          </Link>
          <Link href="/blog/quando-procurar-urologista" className="inline-block py-2 text-[#4A3A30] underline underline-offset-4">
            Quando procurar um urologista
          </Link>
        </div>
      </Section>

      <Section title="Perguntas frequentes" muted>
        <FaqList items={UROLOGY_FAQ} />
      </Section>

      <Section title="Também atende em Campinas">
        <p className="text-base leading-relaxed text-[#4A3A30] dark:text-foreground/80">
          Às sextas, no{" "}
          <Link href="/local/campinas-day-hospital" className="underline underline-offset-4">
            Campinas Day Hospital
          </Link>{" "}
          (Cambuí) e no{" "}
          <Link href="/local/cemed-sao-luiz-campinas" className="underline underline-offset-4">
            CEMED Rede D&apos;Or São Luiz Campinas
          </Link>
          . Veja a página do{" "}
          <Link href="/urologista-campinas" className="underline underline-offset-4">
            urologista em Campinas
          </Link>{" "}
          e todos os{" "}
          <Link href="/consultorios" className="underline underline-offset-4">
            consultórios
          </Link>
          .
        </p>
      </Section>

      <Footer />
      <div className="h-16 bg-[#2E2520] md:hidden" aria-hidden="true" />
      <MobileBottomBar source="urologista-sao-paulo" />
    </div>
  );
}

// ---------------------------------------------------------------------------
// /preenchimento-peniano-sao-paulo
// ---------------------------------------------------------------------------

const FILLER_FACTS = [
  { icon: Stethoscope, color: "#D9C58A", text: "Injeções de ácido hialurônico feitas em consultório, com anestesia local e sem cortes." },
  { icon: Clock, color: "#B7C0A1", text: "O procedimento leva de 30 a 45 minutos e não precisa de internação." },
  { icon: CheckCircle2, color: "#AFC1D0", text: "Aumenta a espessura (circunferência). Não muda o comprimento em ereção." },
  { icon: ShieldCheck, color: "#C7A9C8", text: "O efeito é temporário: o corpo reabsorve o gel aos poucos, ao longo de 1 a 2 anos em média, e o gel pode ser dissolvido com hialuronidase." },
];

const FILLER_STEPS = [
  {
    title: "Contato pelo WhatsApp",
    text: "A equipe responde às dúvidas práticas, como local, horários e preparo, e marca a consulta presencial com exame.",
  },
  {
    title: "Consulta com exame",
    text: "Na CULT Clinic, na Vila Olímpia. O exame define a quantidade de produto e se há alguma contraindicação, como infecção ativa.",
  },
  {
    title: "Procedimento",
    text: "No próprio consultório da CULT Clinic, com anestesia local. Você sai caminhando e volta ao trabalho de escritório no mesmo dia ou no dia seguinte.",
  },
  {
    title: "Acompanhamento",
    text: "Retornos programados para ver a acomodação do gel e orientar os cuidados. A pausa nas relações sexuais é de 4 semanas.",
  },
];

const FILLER_FAQ: Faq[] = [
  {
    question: "Quanto custa o preenchimento peniano em São Paulo?",
    answer:
      "O valor do tratamento depende do exame e é informado por escrito na consulta. A consulta presencial custa R$ 1.000.",
  },
  {
    question: "Onde é feito o preenchimento peniano em São Paulo?",
    answer:
      "A avaliação e o procedimento são feitos na CULT Clinic (Rua do Rocio, 199, conjunto 81, 8º andar, Vila Olímpia), com o urologista Dr. Felipe de Bulhões.",
  },
  {
    question: "Quanto tempo dura o resultado?",
    answer:
      "Em média de 1 a 2 anos, variando conforme o produto e de pessoa para pessoa. O gel não some de uma vez: a reabsorção é lenta e gradual.",
  },
  {
    question: "Dói?",
    answer:
      "O procedimento é feito com creme anestésico e anestesia local na base do pênis. Depois da anestesia, a sensação costuma ser de toque e pressão. O inchaço dos primeiros dias regride aos poucos.",
  },
  {
    question: "Quando posso voltar a treinar e ter relações?",
    answer:
      "Trabalho de escritório no mesmo dia ou no dia seguinte, exercícios moderados depois de 3 a 5 dias, intensos depois de 7 dias e relações sexuais depois de 4 semanas.",
  },
  {
    question: "Por que fazer com um urologista?",
    answer:
      "Porque o procedimento é feito numa região com vasos, nervos e a uretra, e o urologista conhece essa anatomia, avalia a saúde sexual e urinária antes e sabe conduzir uma complicação, se ela acontecer.",
  },
  {
    question: "O atendimento é sigiloso?",
    answer:
      "Sim. A mensagem do WhatsApp chega com um código neutro, sem o assunto escrito, e todo o atendimento segue o sigilo médico.",
  },
  {
    question: "Moro fora de São Paulo. Como faço?",
    answer:
      "A consulta e o procedimento podem ser combinados numa mesma visita, em São Paulo ou em Campinas.",
  },
];

export function PreenchimentoPenianoSaoPaulo() {
  const meta = getPageMetadata("/preenchimento-peniano-sao-paulo");
  usePageMeta({ title: meta.title, description: meta.description });
  const whatsappUrl = getWhatsAppUrl({
    page: "preenchimento-peniano-sao-paulo",
    customMessage: "Olá! Vi a página do site e gostaria de agendar uma avaliação com o Dr. Felipe de Bulhões em São Paulo.",
  });

  return (
    <div className="min-h-screen bg-white dark:bg-background">
      <InternalHeader ctaHref="/consulta" />
      <MedicalPageSchema
        title={meta.title}
        description={meta.description}
        path="/preenchimento-peniano-sao-paulo"
        medicalProcedure="Preenchimento peniano com ácido hialurônico"
      />
      <FAQSchema questions={FILLER_FAQ} />
      <Hero
        eyebrow="Estética íntima masculina · Sigilo médico"
        title="Preenchimento peniano em São Paulo"
        lead="Preenchimento com ácido hialurônico para aumentar a espessura do pênis, feito pelo urologista Dr. Felipe de Bulhões, com avaliação e procedimento na Vila Olímpia."
        whatsappUrl={whatsappUrl}
        whatsappLabel="Falar com a equipe pelo WhatsApp"
        trackId="preenchimento_sp"
      />

      <Section title="Em resumo">
        <div className="grid sm:grid-cols-2 gap-4">
          {FILLER_FACTS.map(({ icon: Icon, color, text }) => (
            <div key={text} className="flex items-start gap-3">
              <IconBadge>
                <Icon className="w-3.5 h-3.5" style={{ color }} />
              </IconBadge>
              <p className="text-base leading-relaxed text-[#4A3A30] dark:text-foreground/80">{text}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 text-sm text-[#4A3A30] dark:text-foreground/80">
          A técnica, os riscos e as perguntas mais comuns estão na página completa do{" "}
          <Link href="/preenchimento-peniano" className="underline underline-offset-4">
            preenchimento peniano com ácido hialurônico
          </Link>{" "}
          e no guia do{" "}
          <Link href="/educativo/engrossamento-peniano" className="underline underline-offset-4">
            engrossamento peniano
          </Link>
          .
        </p>
      </Section>

      <Section title="Como é o atendimento em São Paulo" muted>
        <ol className="space-y-4">
          {FILLER_STEPS.map((step, index) => (
            <li key={step.title} className="flex items-start gap-4 rounded-xl border border-[#2E2520]/10 bg-white dark:bg-card p-5">
              <span className="w-8 h-8 rounded-full bg-[#B87333]/15 text-[#4A3A30] dark:text-foreground flex items-center justify-center text-sm font-semibold shrink-0">
                {index + 1}
              </span>
              <div>
                <h3 className="font-semibold text-[#2E2520] dark:text-foreground">{step.title}</h3>
                <p className="mt-1 text-base leading-relaxed text-[#4A3A30] dark:text-foreground/80">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Section title="Onde é feita a avaliação em São Paulo?">
        <PlacesGrid />
      </Section>

      <Section title="Quem faz" muted>
        <DoctorCard text="Urologista e cirurgião geral. Avalia a saúde sexual e urinária antes de indicar qualquer procedimento estético e acompanha cada caso depois dele." />
      </Section>

      <Section title="Perguntas frequentes">
        <FaqList items={FILLER_FAQ} />
        <p className="mt-6 text-xs text-[#64748B]">
          Conteúdo informativo. A indicação, a quantidade de produto e o resultado esperado variam de pessoa para pessoa e
          são discutidos na consulta.
        </p>
      </Section>

      <Footer />
      <div className="h-16 bg-[#2E2520] md:hidden" aria-hidden="true" />
      <MobileBottomBar source="preenchimento-peniano-sao-paulo" />
    </div>
  );
}

// ---------------------------------------------------------------------------
// /disfuncao-eretil-campinas
// ---------------------------------------------------------------------------

const CAMPINAS_PLACES = [
  {
    name: "Campinas Day Hospital",
    address: "Av. Benjamin Constant, 1991 · Cambuí, Campinas - SP",
    access: "Consultas particulares às sextas-feiras, das 18h às 20h.",
    href: "/local/campinas-day-hospital",
    map: "https://maps.google.com/?q=Av.+Benjamin+Constant,+1991,+Campinas",
  },
  {
    name: "CEMED Rede D'Or São Luiz Campinas",
    address: "Av. Andrade Neves, 863, 4º andar · Centro, Campinas - SP",
    access: "Consultas às sextas-feiras, das 13h às 17h.",
    href: "/local/cemed-sao-luiz-campinas",
    map: "https://maps.google.com/?q=Av.+Andrade+Neves,+863,+Campinas",
  },
];

const ED_STEPS = [
  {
    title: "Conversa e exame",
    text: "Na consulta, o Dr. Felipe de Bulhões pergunta como e quando a ereção falha e revisa remédios em uso, sono, álcool, cigarro e pressão. O exame físico procura sinais de causa hormonal ou de alteração no pênis.",
  },
  {
    title: "Exames de sangue",
    text: "Glicose, colesterol e testosterona, entre outros. A falha de ereção pode ser o primeiro sinal de diabetes ou de problema nos vasos, e vale investigar.",
  },
  {
    title: "Tratamento por etapas",
    text: "O tratamento da disfunção erétil é feito por etapas: primeiro o ajuste de hábitos e de remédios que atrapalham a ereção, depois comprimidos com receita médica e, quando eles não bastam, injeção no pênis. A prótese peniana fica para quem não teve resposta às outras opções.",
  },
  {
    title: "Retorno",
    text: "O retorno serve para ver os exames e ajustar a dose ou trocar de tratamento. O retorno em até 30 dias está incluso na consulta.",
  },
];

const ED_FAQ: Faq[] = [
  {
    question: "Onde tratar disfunção erétil em Campinas?",
    answer:
      "Com o urologista Dr. Felipe de Bulhões, no Campinas Day Hospital (Av. Benjamin Constant, 1991, Cambuí), às sextas-feiras, em consulta particular. Quando há indicação de cirurgia, ela pode ser feita no Hospital São Luiz, da Rede D'Or, ou em outro hospital, conforme o caso.",
  },
  {
    question: "Brochar de vez em quando é disfunção erétil?",
    answer:
      "Uma falha isolada, com cansaço, álcool ou ansiedade, é comum. Passa a ser disfunção erétil quando a dificuldade de ter ou manter a ereção se repete e atrapalha a relação. Nesse caso, vale consultar.",
  },
  {
    question: "Disfunção erétil tem cura?",
    answer:
      "Tem tratamento. Quando a causa é corrigível, como um remédio, a testosterona baixa ou a ansiedade, a ereção pode voltar ao normal. Nos outros casos, os tratamentos permitem ter relações, e a escolha é feita com o médico.",
  },
  {
    question: "Posso tomar o comprimido para ereção sem consulta?",
    answer:
      "Não é o indicado. O comprimido não combina com alguns remédios do coração, como os nitratos, e a falha de ereção pode esconder diabetes ou problema nos vasos, que precisam de exame.",
  },
  {
    question: "A consulta é sigilosa?",
    answer:
      "Sim. Todo o atendimento segue o sigilo médico, e a mensagem do WhatsApp chega com um código neutro, sem o assunto escrito.",
  },
  {
    question: "Atende convênio?",
    answer:
      "O atendimento é particular, com recibo para pedir reembolso ao plano. O valor e a forma de reservar estão na página da consulta.",
  },
];

export function DisfuncaoEretilCampinas() {
  const meta = getPageMetadata("/disfuncao-eretil-campinas");
  usePageMeta({ title: meta.title, description: meta.description });
  const whatsappUrl = getWhatsAppUrl({
    page: "disfuncao-eretil-campinas",
    customMessage: "Olá! Vi a página do site e gostaria de agendar uma consulta em Campinas com o Dr. Felipe de Bulhões.",
  });

  return (
    <div className="min-h-screen bg-white dark:bg-background">
      <InternalHeader ctaHref="/consulta" />
      <MedicalPageSchema title={meta.title} description={meta.description} path="/disfuncao-eretil-campinas" />
      <FAQSchema questions={ED_FAQ} />
      <Hero
        eyebrow="Saúde sexual masculina · Campinas"
        title="Disfunção erétil em Campinas"
        lead="Disfunção erétil é a dificuldade repetida de ter ou manter a ereção, a ponto de atrapalhar a relação. Uma falha isolada, com cansaço, álcool ou ansiedade, é comum. A disfunção erétil tem tratamento e pode ser o primeiro sinal de diabetes ou de problema nos vasos. O urologista Dr. Felipe de Bulhões (CRM-SP 202291, RQE 146538) atende em Campinas, em consulta particular e com sigilo médico, às sextas-feiras no Campinas Day Hospital."
        whatsappUrl={whatsappUrl}
        whatsappLabel="Agendar pelo WhatsApp"
        trackId="disfuncao_eretil_campinas"
      />

      <Section title="Como é o tratamento da disfunção erétil?">
        <ol className="space-y-4">
          {ED_STEPS.map((step, index) => (
            <li key={step.title} className="flex items-start gap-4 rounded-xl border border-[#2E2520]/10 bg-white dark:bg-card p-5">
              <span className="w-8 h-8 rounded-full bg-[#B87333]/15 text-[#4A3A30] dark:text-foreground flex items-center justify-center text-sm font-semibold shrink-0">
                {index + 1}
              </span>
              <div>
                <h3 className="font-semibold text-[#2E2520] dark:text-foreground">{step.title}</h3>
                <p className="mt-1 text-base leading-relaxed text-[#4A3A30] dark:text-foreground/80">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-6 text-sm text-[#4A3A30] dark:text-foreground/80">
          Causas, exames e cada opção estão explicados no{" "}
          <Link href="/educativo/disfuncao-eretil" className="underline underline-offset-4">
            guia completo da disfunção erétil
          </Link>{" "}
          e na página da{" "}
          <Link href="/educativo/protese-peniana" className="underline underline-offset-4">
            prótese peniana
          </Link>
          .
        </p>
      </Section>

      <Section title="Onde fica o consultório em Campinas?" muted>
        <PlacesGrid places={CAMPINAS_PLACES} />
        <div className="mt-4 flex items-center gap-2 text-sm text-[#64748B]">
          <IconBadge>
            <Video className="w-3.5 h-3.5" style={{ color: "#B7C0A1" }} />
          </IconBadge>
          Prefere começar de casa? A consulta também pode ser feita por vídeo.
        </div>
      </Section>

      <Section title="Quem é o urologista que atende?">
        <DoctorCard
          alt="Dr. Felipe de Bulhões, urologista em Campinas"
          text="Urologista e cirurgião geral, Membro Titular do Colégio Brasileiro de Cirurgiões e membro da Sociedade Brasileira de Urologia. Formação no Instituto D'Or de Ensino e Pesquisa."
        />
        <div className="mt-5 flex flex-wrap gap-x-6 text-sm font-medium">
          <Link href="/consulta" className="inline-block py-2 text-[#4A3A30] underline underline-offset-4">
            Valor e reserva da consulta
          </Link>
          <Link href="/andrologia-performance-masculina" className="inline-block py-2 text-[#4A3A30] underline underline-offset-4">
            Ereção, ejaculação e testosterona
          </Link>
        </div>
      </Section>

      <Section title="Perguntas frequentes" muted>
        <FaqList items={ED_FAQ} />
        <p className="mt-6 text-xs text-[#64748B]">
          Conteúdo informativo, com base nas diretrizes da EAU e da AUA. O tratamento é definido na consulta, caso a caso.
        </p>
      </Section>

      <Footer />
      <div className="h-16 bg-[#2E2520] md:hidden" aria-hidden="true" />
      <MobileBottomBar source="disfuncao-eretil-campinas" />
    </div>
  );
}

// ---------------------------------------------------------------------------
// /urologista-campinas
// ---------------------------------------------------------------------------

const CAMPINAS_UROLOGY_TOPICS = [
  { label: "Próstata: PSA, exame e próstata aumentada", href: "/saude-da-prostata" },
  { label: "Pedra no rim e cólica renal", href: "/litotripsia-calculo-renal" },
  { label: "Vasectomia sem bisturi", href: "/vasectomia-sem-bisturi" },
  { label: "Ereção, ejaculação e testosterona", href: "/andrologia-performance-masculina" },
  { label: "Estética íntima e preenchimento peniano", href: "/preenchimento-peniano" },
  { label: "Infecção urinária", href: "/educativo/infeccao-urinaria" },
  { label: "Incontinência e exame urodinâmico", href: "/avaliacao-urodinamica" },
  { label: "Câncer de próstata, bexiga, rim e testículo", href: "/uro-oncologia" },
  { label: "Cirurgia robótica e minimamente invasiva", href: "/cirurgia-robotica-urologia" },
  { label: "Fertilidade e varicocele", href: "/educativo/varicocele" },
];

const CAMPINAS_UROLOGY_FAQ: Faq[] = [
  {
    question: "Onde o Dr. Felipe de Bulhões atende em Campinas?",
    answer:
      "Às sextas-feiras, em dois locais. No CEMED Rede D'Or São Luiz Campinas, na Av. Andrade Neves, 863, 4º andar, Centro, das 13h às 17h. No Campinas Day Hospital, na Av. Benjamin Constant, 1991, Cambuí, das 18h às 20h, em consulta particular. Também há teleconsulta por vídeo e atendimento em São Paulo.",
  },
  {
    question: "Quanto custa a consulta com urologista particular em Campinas?",
    answer:
      "A consulta custa R$ 1.000, presencial ou por vídeo. Na presencial, o sinal de R$ 300 reserva o horário e os R$ 700 restantes são pagos no dia, por Pix ou cartão. O retorno em até 30 dias para ver os exames está incluso.",
  },
  {
    question: "Atende convênio em Campinas?",
    answer:
      "No Campinas Day Hospital, o atendimento é particular. Você recebe recibo para pedir reembolso ao seu plano; vale perguntar antes ao plano quanto ele reembolsa por consulta com urologista. No CEMED, o agendamento é feito pelo site da Rede D'Or São Luiz.",
  },
  {
    question: "Quanto tempo dura a consulta?",
    answer:
      "Cerca de 1 hora, com conversa detalhada, exame físico quando indicado e explicação das opções de tratamento, com pedido de exames se for preciso.",
  },
  {
    question: "Com que idade o homem deve ir ao urologista?",
    answer:
      "Em qualquer idade, quando há dúvida ou sintoma. Dúvidas sobre ereção, ejaculação, fertilidade, vasectomia, dor ou alteração na urina são motivo de consulta. A partir dos 45 a 50 anos entra também a conversa sobre a próstata e o PSA.",
  },
  {
    question: "Como agendar a consulta em Campinas?",
    answer:
      "Pelo WhatsApp (11) 98112-4455, só mensagens, ou pela página de consulta, onde é possível pagar o sinal e reservar o horário.",
  },
];

export function UrologistaCampinas() {
  const meta = getPageMetadata("/urologista-campinas");
  usePageMeta({ title: meta.title, description: meta.description });
  const whatsappUrl = getWhatsAppUrl({
    page: "urologista-campinas",
    customMessage: "Olá! Vi a página do urologista em Campinas e gostaria de agendar uma consulta com o Dr. Felipe de Bulhões.",
  });

  return (
    <div className="min-h-screen bg-white dark:bg-background">
      <InternalHeader ctaHref="/consulta" />
      <MedicalPageSchema title={meta.title} description={meta.description} path="/urologista-campinas" />
      <FAQSchema questions={CAMPINAS_UROLOGY_FAQ} />
      <Hero
        eyebrow="Campinas · Cambuí e Centro"
        title="Urologista em Campinas"
        lead="O Dr. Felipe de Bulhões atende em Campinas às sextas-feiras, no Campinas Day Hospital, no Cambuí, e no CEMED Rede D'Or São Luiz Campinas, no Centro. No Campinas Day Hospital, a consulta é particular, dura cerca de 1 hora e inclui o retorno para ver os exames."
        whatsappUrl={whatsappUrl}
        whatsappLabel="Agendar pelo WhatsApp"
        trackId="urologista_campinas"
      />

      <Section title="Onde fica o consultório em Campinas?">
        <PlacesGrid places={CAMPINAS_PLACES} />
        <div className="mt-4 flex items-center gap-2 text-sm text-[#64748B]">
          <IconBadge>
            <Video className="w-3.5 h-3.5" style={{ color: "#B7C0A1" }} />
          </IconBadge>
          Mora longe ou fora de Campinas? A consulta também pode ser feita por vídeo, para todo o Brasil.
        </div>
        <p className="mt-4 text-sm text-[#4A3A30] dark:text-foreground/80">
          Quando há indicação de cirurgia, ela é feita em Campinas, no Campinas Day Hospital, no CEMED Rede D&apos;Or São
          Luiz Campinas ou no Hospital Vera Cruz. O local depende do procedimento e da preferência do paciente.
        </p>
      </Section>

      <Section title="O que o urologista trata na consulta?" muted>
        <div className="grid sm:grid-cols-2 gap-3">
          {CAMPINAS_UROLOGY_TOPICS.map((topic) => (
            <Link
              key={topic.href}
              href={topic.href}
              className="group flex items-center gap-3 rounded-lg border border-[#2E2520]/10 bg-white dark:bg-card p-4 hover:border-[#B87333]/40 transition-colors"
            >
              <div className="w-7 h-7 rounded-md bg-[#B87333]/15 group-hover:bg-[#B87333]/25 transition-colors flex items-center justify-center shrink-0">
                <Stethoscope className="w-3.5 h-3.5" style={{ color: "#D9C58A" }} />
              </div>
              <span className="text-sm text-[#2E2520] dark:text-foreground">{topic.label}</span>
            </Link>
          ))}
        </div>
      </Section>

      <Section title="Como é a consulta com o urologista em Campinas?">
        <div className="grid sm:grid-cols-2 gap-4 mb-6">
          {CONSULT_FACTS.map(({ icon: Icon, color, text }) => (
            <div key={text} className="flex items-start gap-3">
              <IconBadge>
                <Icon className="w-3.5 h-3.5" style={{ color }} />
              </IconBadge>
              <p className="text-base leading-relaxed text-[#4A3A30] dark:text-foreground/80">{text}</p>
            </div>
          ))}
        </div>
        <DoctorCard
          alt="Dr. Felipe de Bulhões, urologista em Campinas"
          text="Membro Titular do Colégio Brasileiro de Cirurgiões e membro da Sociedade Brasileira de Urologia. Formação no Instituto D'Or de Ensino e Pesquisa, em São Paulo."
        />
        <div className="mt-5 flex flex-wrap gap-x-6 text-sm font-medium">
          <Link href="/primeira-consulta" className="inline-block py-2 text-[#4A3A30] underline underline-offset-4">
            O que levar na primeira consulta
          </Link>
          <Link href="/blog/urologista-campinas-quando-procurar" className="inline-block py-2 text-[#4A3A30] underline underline-offset-4">
            Quando procurar um urologista em Campinas
          </Link>
          <Link href="/disfuncao-eretil-campinas" className="inline-block py-2 text-[#4A3A30] underline underline-offset-4">
            Disfunção erétil em Campinas
          </Link>
        </div>
      </Section>

      <Section title="Perguntas frequentes" muted>
        <FaqList items={CAMPINAS_UROLOGY_FAQ} />
      </Section>

      <Section title="Também atende em São Paulo">
        <p className="text-base leading-relaxed text-[#4A3A30] dark:text-foreground/80">
          Às segundas e quartas, na{" "}
          <Link href="/local/cult-med-vila-olimpia" className="underline underline-offset-4">
            CULT Clinic
          </Link>
          , na Vila Olímpia. Veja a página do{" "}
          <Link href="/urologista-sao-paulo" className="underline underline-offset-4">
            urologista em São Paulo
          </Link>{" "}
          e todos os{" "}
          <Link href="/consultorios" className="underline underline-offset-4">
            consultórios
          </Link>
          .
        </p>
      </Section>

      <Footer />
      <div className="h-16 bg-[#2E2520] md:hidden" aria-hidden="true" />
      <MobileBottomBar source="urologista-campinas" />
    </div>
  );
}
