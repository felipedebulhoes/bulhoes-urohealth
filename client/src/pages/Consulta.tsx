/*
 * Design: Clinical Precision — Swiss Medical Design
 * Página /consulta — valor, o que está incluído e pagamento da consulta.
 * Vende só a consulta (nunca procedimento) e mostra o valor cheio, sem
 * desconto nem urgência (Res. CFM 2.336/2023). O pagamento abre o Jim
 * (InfinitePay) pelos links curtos /pagar/*, contados no servidor.
 */
import { Link } from "wouter";
import { WebPageSchema } from "@/components/SchemaMarkup";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  CalendarCheck,
  CheckCircle,
  Clock,
  CreditCard,
  FileText,
  MapPin,
  MessageCircle,
  Monitor,
  RefreshCw,
  Stethoscope,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import WhatsAppButton from "@/components/WhatsAppButton";
import MobileBottomBar from "@/components/MobileBottomBar";
import PageBreadcrumbs from "@/components/PageBreadcrumbs";
import { usePageMeta } from "@/hooks/usePageMeta";
import { trackCtaClick, trackWhatsAppClick } from "@/lib/analytics";
import { getWhatsAppUrl } from "@/lib/tracking";

const LOGO_URL = "/brand/logo-site-fundo-claro.png";
const PAY_QUERY = "?utm_source=site&utm_medium=consulta&utm_campaign=pagamento";

const included = [
  { icon: Clock, text: "Cerca de 1 hora com o Dr. Felipe de Bulhões." },
  { icon: Stethoscope, text: "Conversa detalhada e exame físico quando indicado." },
  { icon: FileText, text: "Diagnóstico e opções de tratamento explicados, com pedido de exames se for preciso." },
  { icon: RefreshCw, text: "Retorno em até 30 dias incluso, para ver os exames." },
];

const places = [
  { name: "CULT Clinic Vila Olímpia", detail: "Rua do Rocio, 199, conjunto 81, 8º andar · Vila Olímpia, São Paulo", href: "/local/cult-med-vila-olimpia" },
  { name: "Campinas Day Hospital", detail: "Av. Benjamin Constant, 1991 · Cambuí, Campinas", href: "/local/campinas-day-hospital" },
];

const faqs = [
  {
    q: "A consulta aceita convênio?",
    a: "A consulta é particular. Você recebe recibo com os dados para pedir reembolso ao seu plano. Vale perguntar antes ao plano quanto ele reembolsa por consulta com urologista.",
  },
  {
    q: "Posso remarcar a consulta?",
    a: "Sim. Remarcou ou cancelou até 24 horas antes, o sinal vale para a nova data ou é devolvido. Falta sem aviso ou cancelamento com menos de 24 horas não tem devolução do sinal.",
  },
  {
    q: "Como pago o restante da consulta presencial?",
    a: "Na consulta presencial, os R$ 550 restantes são pagos no dia, por Pix ou cartão. A teleconsulta é paga inteira antes.",
  },
  {
    q: "E se o meu assunto for estética íntima?",
    a: "Para estética íntima, antes de marcar qualquer coisa, o Dr. Felipe de Bulhões conversa com você por vídeo para entender o que você procura e dizer se pode ajudar. Essa conversa não substitui a consulta. Peça pelo WhatsApp.",
  },
];

function payClick(type: "sinal" | "teleconsulta") {
  trackCtaClick(`pagar_${type}`, "consulta_page");
}

export default function Consulta() {
  usePageMeta({
    title: "Consulta particular com urologista",
    description:
      "Valor da consulta com o Dr. Felipe de Bulhões, urologista em São Paulo e Campinas: R$ 850, presencial ou teleconsulta. Reserve com sinal de R$ 300.",
    canonical: "https://felipebulhoes.com/consulta",
  });

  const paidUrl = getWhatsAppUrl({
    page: "consulta",
    customMessage: "Olá! Paguei pelo site e quero escolher o horário da consulta.",
  });
  const preEvalUrl = getWhatsAppUrl({
    // O assunto é sempre estética íntima (AR-02), venha a pessoa de onde vier.
    page: "estetica-intima-masculina",
    customMessage: "Olá! Gostaria de uma conversa inicial por vídeo com o Dr. Felipe de Bulhões.",
  });
  const teamUrl = getWhatsAppUrl({ page: "consulta" });

  return (
    <div className="min-h-screen bg-white dark:bg-card">
      <WebPageSchema path="/consulta" />
      <header className="brand-campaign-header bg-[#F7F5F2] py-4 sticky top-0 z-50 border-b border-[#2E2520]/10">
        <div className="container flex items-center justify-between">
          <Link href="/">
            <img loading="eager" src={LOGO_URL} alt="Dr. Felipe de Bulhões - Urologista" className="h-12 lg:h-14 w-auto" />
          </Link>
          <Link href="/">
            <Button variant="outline" className="brand-campaign-outline text-[#2E2520] border-[#4A3A30]/35 hover:bg-[#4A3A30]/10 bg-transparent">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Voltar
            </Button>
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-gradient-to-b from-[#1C3D5A] to-[#0F3460] py-10 lg:py-20">
        <div className="container">
          <PageBreadcrumbs className="mb-5 lg:mb-7" />
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="max-w-3xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-px w-10 bg-[#C9B6A3]" />
              <span className="text-[#C9B6A3] text-sm font-semibold uppercase tracking-[0.15em]">São Paulo, Campinas ou por vídeo</span>
            </div>
            <h1 className="text-3xl lg:text-5xl text-white leading-tight mb-4">Consulta particular com urologista</h1>
            <p className="text-white/70 text-base lg:text-lg leading-relaxed">
              A consulta particular com o urologista Dr. Felipe de Bulhões custa R$ 850, presencial ou por teleconsulta, e dura cerca de 1 hora. Na presencial, um sinal de R$ 300 reserva o horário e os R$ 550 restantes são pagos no dia, por Pix ou cartão. O retorno em até 30 dias para ver os exames está incluso. O atendimento é na CULT Clinic Vila Olímpia, em São Paulo, e no Campinas Day Hospital, em Campinas.
            </p>
            <p className="mt-6 text-sm leading-relaxed text-white/75">
              <span className="font-semibold text-white">Dr. Felipe de Bulhões</span> · Urologista
              <br />
              <span className="text-white/60">CRM-SP 202291 · RQE 146538 (Urologia) · RQE 114019 (Cirurgia Geral)</span>
            </p>
          </motion.div>
        </div>
      </section>

      {/* Valores e pagamento */}
      <section className="py-12 lg:py-16 bg-[#F7F5F2]" aria-labelledby="valores">
        <div className="container max-w-5xl">
          <h2 id="valores" className="text-2xl lg:text-3xl text-[#2E2520] dark:text-foreground mb-8 text-center">Quanto custa a consulta com o urologista?</h2>
          <div className="grid md:grid-cols-2 gap-5">
            <div className="rounded-2xl border border-[#2E2520]/10 bg-white dark:bg-card p-6 lg:p-8 flex flex-col">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-9 h-9 rounded-md bg-[#B87333]/15 flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" style={{ color: "#AFC1D0" }} />
                </div>
                <h3 className="text-lg font-semibold text-[#2E2520] dark:text-foreground">Consulta presencial</h3>
              </div>
              <p className="text-3xl font-bold text-[#8B5A2B] font-sans">R$ 850</p>
              <p className="mt-3 text-sm leading-relaxed text-[#4A3A30] dark:text-foreground/75">
                O sinal de R$ 300 reserva o horário e é descontado do valor. No dia, você paga os R$ 550 restantes.
              </p>
              <a
                href={`/pagar/sinal${PAY_QUERY}`}
                onClick={() => payClick("sinal")}
                className="schedule-cta schedule-cta--primary mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-lg px-6 text-sm font-semibold"
              >
                <CreditCard className="h-4 w-4" aria-hidden="true" />
                Reservar com sinal de R$ 300
              </a>
            </div>

            <div className="rounded-2xl border border-[#2E2520]/10 bg-white dark:bg-card p-6 lg:p-8 flex flex-col">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-9 h-9 rounded-md bg-[#B87333]/15 flex items-center justify-center shrink-0">
                  <Monitor className="w-4 h-4" style={{ color: "#B7C0A1" }} />
                </div>
                <h3 className="text-lg font-semibold text-[#2E2520] dark:text-foreground">Teleconsulta</h3>
              </div>
              <p className="text-3xl font-bold text-[#8B5A2B] font-sans">R$ 850</p>
              <p className="mt-3 text-sm leading-relaxed text-[#4A3A30] dark:text-foreground/75">
                Consulta por vídeo, para todo o Brasil. O valor é pago inteiro antes, e o link chega pelo WhatsApp.
              </p>
              <a
                href={`/pagar/teleconsulta${PAY_QUERY}`}
                onClick={() => payClick("teleconsulta")}
                className="schedule-cta schedule-cta--primary mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-lg px-6 text-sm font-semibold"
              >
                <CreditCard className="h-4 w-4" aria-hidden="true" />
                Pagar teleconsulta
              </a>
            </div>
          </div>
          <p className="mt-5 text-center text-xs text-[#4A3A30] dark:text-foreground/70">
            Pix ou cartão, em página segura da InfinitePay. Você recebe recibo para pedir reembolso ao seu plano.
          </p>
        </div>
      </section>

      {/* Como funciona */}
      <section className="py-12 lg:py-16" aria-labelledby="como-funciona">
        <div className="container max-w-4xl">
          <h2 id="como-funciona" className="text-2xl lg:text-3xl text-[#2E2520] dark:text-foreground mb-8 text-center">Como reservar a consulta?</h2>
          <ol className="grid sm:grid-cols-3 gap-4">
            {[
              "Pague o sinal ou a teleconsulta pelo botão acima.",
              "Mande a mensagem pronta no WhatsApp para escolher o horário.",
              "A equipe confirma o dia, o local e as orientações.",
            ].map((step, i) => (
              <li key={step} className="rounded-xl border border-[#2E2520]/10 bg-[#F8FAFB] dark:bg-card p-5">
                <span className="block text-sm font-semibold text-[#8B5A2B] mb-2">{i + 1}</span>
                <span className="text-sm leading-relaxed text-[#2E2520] dark:text-foreground/80">{step}</span>
              </li>
            ))}
          </ol>
          <div className="mt-6 text-center">
            <a
              href={paidUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackWhatsAppClick("consulta_pago")}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[#4A3A30]/35 px-6 text-sm font-semibold text-[#2E2520] dark:text-foreground hover:bg-[#4A3A30]/10"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Já paguei: escolher meu horário
            </a>
          </div>
        </div>
      </section>

      {/* O que está incluído */}
      <section className="py-12 lg:py-16 bg-[#F7F5F2]" aria-labelledby="incluido">
        <div className="container max-w-4xl">
          <h2 id="incluido" className="text-2xl lg:text-3xl text-[#2E2520] dark:text-foreground mb-8 text-center">O que está incluído na consulta?</h2>
          <ul className="grid sm:grid-cols-2 gap-4">
            {included.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-3 rounded-xl bg-white dark:bg-card border border-[#2E2520]/10 p-5">
                <div className="w-7 h-7 rounded-md bg-[#B87333]/15 flex items-center justify-center shrink-0">
                  <Icon className="w-3.5 h-3.5" style={{ color: "#C9B6A3" }} />
                </div>
                <span className="text-sm leading-relaxed text-[#2E2520] dark:text-foreground/80">{text}</span>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-center text-sm text-[#4A3A30] dark:text-foreground/70">
            Quer saber como se preparar?{" "}
            <Link href="/primeira-consulta" className="underline underline-offset-4">Veja o guia da primeira consulta</Link>.
          </p>
        </div>
      </section>

      {/* Onde */}
      <section className="py-12 lg:py-16" aria-labelledby="onde">
        <div className="container max-w-4xl">
          <h2 id="onde" className="text-2xl lg:text-3xl text-[#2E2520] dark:text-foreground mb-8 text-center">Onde o Dr. Felipe de Bulhões atende?</h2>
          <div className="grid sm:grid-cols-3 gap-4">
            {places.map((p) => (
              <Link key={p.href} href={p.href} className="block rounded-xl border border-[#2E2520]/10 bg-[#F8FAFB] dark:bg-card p-5 hover:shadow-md transition-all">
                <MapPin className="w-5 h-5 mb-2" style={{ color: "#AFC1D0" }} />
                <h3 className="font-semibold text-[#2E2520] dark:text-foreground text-sm mb-1">{p.name}</h3>
                <p className="text-xs text-[#4A3A30] dark:text-foreground/70">{p.detail}</p>
              </Link>
            ))}
          </div>
          <p className="mt-4 flex items-center justify-center gap-2 text-sm text-[#4A3A30] dark:text-foreground/70">
            <Monitor className="w-4 h-4" style={{ color: "#B7C0A1" }} aria-hidden="true" />
            Teleconsulta para todo o Brasil.
          </p>
        </div>
      </section>

      {/* Perguntas */}
      <section className="py-12 lg:py-16 bg-[#F7F5F2]" aria-labelledby="perguntas">
        <div className="container max-w-3xl">
          <h2 id="perguntas" className="text-2xl lg:text-3xl text-[#2E2520] dark:text-foreground mb-8 text-center">Perguntas frequentes</h2>
          <div className="space-y-3">
            {faqs.map((f) => (
              <details key={f.q} className="group rounded-xl bg-white dark:bg-card border border-[#2E2520]/10 p-5">
                <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-3 text-sm font-semibold text-[#2E2520] dark:text-foreground">
                  <h3 style={{ font: "inherit", letterSpacing: "inherit", margin: 0 }}>{f.q}</h3>
                  <CheckCircle className="w-4 h-4 shrink-0 text-[#C9B6A3]" aria-hidden="true" />
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-[#4A3A30] dark:text-foreground/75">{f.a}</p>
              </details>
            ))}
          </div>
          <div className="mt-6 flex flex-col items-center gap-2">
            <a
              href={teamUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackWhatsAppClick("consulta_equipe")}
              className="inline-flex min-h-11 items-center justify-center gap-2 text-sm font-semibold text-[#2E2520] dark:text-foreground underline underline-offset-4"
            >
              Falar com a equipe pelo WhatsApp
            </a>
            <a
              href={preEvalUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackWhatsAppClick("consulta_pre_avaliacao")}
              className="inline-flex min-h-11 items-center justify-center gap-2 text-sm font-semibold text-[#2E2520] dark:text-foreground underline underline-offset-4"
            >
              <CalendarCheck className="h-4 w-4" aria-hidden="true" />
              Estética íntima: pedir a conversa por vídeo
            </a>
          </div>
        </div>
      </section>

      <footer className="bg-[#0F2A3F] py-8">
        <div className="container text-center">
          <p className="text-white/70 text-sm mb-3">
            Dr. Felipe de Bulhões Ojeda · CRM-SP 202291 · RQE 146538 (Urologia) · RQE 114019 (Cirurgia Geral).
          </p>
          <p className="text-white/55 text-sm">&copy; {new Date().getFullYear()} Dr. Felipe de Bulhões · Urologista</p>
          <p className="text-white/55 text-xs mt-2 pb-16 md:pb-0">Este conteúdo é informativo e não substitui a consulta médica.</p>
        </div>
      </footer>

      <MobileBottomBar source="consulta" />
      <WhatsAppButton message="Olá! Vim pela página da consulta e tenho uma dúvida." source="consulta" />
    </div>
  );
}
