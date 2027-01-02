/*
 * Design: Clinical Precision — Swiss Medical Design
 * Shared layout for educational pages with header, hero, footer, and SEO meta tags
 */
import { useEffect } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import InternalHeader from "@/components/InternalHeader";
import WhatsAppButton from "./WhatsAppButton";
import MobileBottomBar from "./MobileBottomBar";
import { trackEducationalPageView, trackDoctoraliaClick, trackWhatsAppClick } from "@/lib/analytics";
import { getWhatsAppUrl, isIntimateTopic, NEUTRAL_WHATSAPP_MESSAGE } from "@/lib/tracking";
import { MedicalPageSchema } from "@/components/SchemaMarkup";
import { useLocation } from "wouter";
import { getIndexedDocumentMeta } from "@shared/pageMetadata";
import { formatMedicalReviewDate, getMedicalReviewDate } from "@shared/medicalReview";
import SocialShareButtons from "@/components/SocialShareButtons";
import { CTAButtonWithAnimation } from "@/components/CTAButtonWithAnimation";
import PageBreadcrumbs from "@/components/PageBreadcrumbs";
import { foldEducationalSections } from "@/components/foldEducationalSections";
import InlineConsultCTA from "@/components/InlineConsultCTA";
import AnswerSummary from "@/components/AnswerSummary";

interface EducationalLayoutProps {
  title: string;
  subtitle: string;
  description: string;
  /** Mantido por compatibilidade: o filete do topo agora é sempre champagne (#C9B6A3). */
  accentColor?: string;
  metaTitle?: string;
  metaDescription?: string;
  medicalCondition?: string;
  medicalProcedure?: string;
  /** Resumo direto (2 ou 3 frases) mostrado logo abaixo da descrição. */
  answerSummary?: string;
  /** Cápsula de resposta: pergunta (H2) e resposta de 120 a 150 caracteres, sem link. */
  answerQuestion?: string;
  answerLead?: string;
  /** Mostra o retrato do médico no topo (faixa no celular, coluna à direita no computador). */
  authorPortrait?: boolean;
  children: React.ReactNode;
}

const AUTHOR_PORTRAIT = "/manus-storage/felipe-portrait_0e0693e4_be070ac1.webp";

export default function EducationalLayout({
  title,
  subtitle,
  description,
  metaTitle,
  metaDescription,
  medicalCondition,
  medicalProcedure,
  answerSummary,
  answerQuestion,
  answerLead,
  authorPortrait = false,
  children,
}: EducationalLayoutProps) {
  const [currentPath] = useLocation();
  const reviewDate = getMedicalReviewDate(currentPath);
  const pageSlug = typeof window !== "undefined"
    ? window.location.pathname.replace(/^\//, "").replace(/\//g, "-") || "home"
    : "educational";

  const doctoraliaUrl = `https://www.doctoralia.com.br/perfil/felipe-de-bulhoes?utm_source=site&utm_medium=educational&utm_campaign=${pageSlug}`;
  const whatsappCtaUrl = getWhatsAppUrl({ page: pageSlug });

  useEffect(() => {
    // Nas páginas indexáveis, vale o mesmo título e descrição do servidor.
    const indexed = getIndexedDocumentMeta(currentPath);
    const pageTitle = indexed?.title || metaTitle || `${title} | Dr. Felipe de Bulhões - Urologista`;
    document.title = pageTitle;

    const metaDesc = indexed?.description || metaDescription || description;
    let metaTag = document.querySelector('meta[name="description"]');
    if (!metaTag) {
      metaTag = document.createElement("meta");
      metaTag.setAttribute("name", "description");
      document.head.appendChild(metaTag);
    }
    metaTag.setAttribute("content", metaDesc);

    trackEducationalPageView(title, window.location.pathname);

    return () => {
      document.title = "Dr. Felipe de Bulhões | Urologista em São Paulo e Campinas";
    };
  }, [title, description, metaTitle, metaDescription, currentPath]);

  const handleDoctoraliaClick = () => {
    trackDoctoraliaClick(`educational_${pageSlug}`);
  };

  return (
    <div className="min-h-screen bg-white dark:bg-card">
      {/* Schema Markup for SEO */}
      <MedicalPageSchema
        title={metaTitle || title}
        description={metaDescription || description}
        path={currentPath}
        medicalCondition={medicalCondition || title}
        medicalProcedure={medicalProcedure}
      />

      {/* Cabeçalho único das páginas internas (logotipo /brand/logo-site-fundo-claro.png, busca e Agendar).
          O CTA do topo é o WhatsApp, o mesmo caminho do preenchimento; a Doctoralia segue no fecho da página. */}
      <InternalHeader
        className="brand-campaign-header"
        ctaHref={whatsappCtaUrl}
        onCtaClick={() => trackWhatsAppClick(`educational_header_${pageSlug}`)}
        loadingText="Abrindo…"
        ctaLabel={
          <>
            <span className="sm:hidden">Agendar</span>
            <span className="hidden sm:inline">Agendar via WhatsApp</span>
          </>
        }
      />

      {/* Topo claro, caminho 2: rótulo curto, H1, linha de apoio e assinatura */}
      <section className="educational-hero border-b border-[#E7E1DA] bg-[#F7F5F2] pt-8 pb-14 lg:pt-12 lg:pb-20">
        <div className="container">
          <PageBreadcrumbs tone="default" className={authorPortrait ? "mb-5 lg:mb-8" : "mb-8"} />
          <div className={authorPortrait ? "educational-hero-grid" : undefined}>
          {authorPortrait && (
            <figure className="educational-hero-portrait">
              <img
                src={AUTHOR_PORTRAIT}
                alt="Dr. Felipe de Bulhões, urologista"
                width={1440}
                height={1440}
                loading="eager"
                fetchPriority="high"
                decoding="async"
              />
            </figure>
          )}
          <motion.div
            initial={{ y: 8 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
            className="max-w-3xl"
          >
            <div className="mb-4 flex items-center gap-3">
              <span aria-hidden="true" className="h-px w-10 bg-[#C9B6A3]" />
              <span className="font-sans text-[12px] font-medium uppercase tracking-[0.24em] text-[#4A3A30]">
                Guia educativo
              </span>
            </div>
            <h1 className="educational-hero-title text-[1.625rem] leading-[1.2] text-[#2E2520] sm:text-4xl lg:text-[2.75rem]">
              {title}
            </h1>
            <p className="educational-hero-subtitle mt-3 font-sans text-base font-light leading-relaxed text-[#4A3A30]">
              {subtitle}
            </p>
            <p className="mt-5 font-sans text-base leading-relaxed text-[#2E2520]/80 lg:text-lg">{description}</p>
            {(answerSummary || (answerQuestion && answerLead)) && (
              <AnswerSummary text={answerSummary} question={answerQuestion} lead={answerLead} tone="light" className="mt-6" />
            )}
            <div className="mt-8 flex items-center gap-3 border-t border-[#C9B6A3]/60 pt-5">
              {!authorPortrait && <img
                src="/manus-storage/instagram_profile_bc867e99_9d4bb2af.webp"
                alt=""
                width={44}
                height={44}
                loading="eager"
                className="h-11 w-11 shrink-0 rounded-full border border-[#C9B6A3]/60 object-cover"
                onError={(event) => { event.currentTarget.style.display = "none"; }}
              />}
              <p className="text-sm leading-relaxed text-[#4A3A30]">
                <span className="font-semibold text-[#2E2520]">Dr. Felipe de Bulhões</span> · Urologista
                <br />
                <span className="text-[#4A3A30]">
                  CRM-SP 202291 · RQE 146538
                  {reviewDate && ` · Revisado em ${formatMedicalReviewDate(reviewDate)}`}
                  {" · "}
                  <Link href="/sobre" className="underline decoration-[#8D7B6B] underline-offset-4 hover:text-[#2E2520]">
                    Sobre o médico
                  </Link>
                </span>
              </p>
            </div>
          </motion.div>
          </div>
        </div>
      </section>
      {/* Conteúdo: superfícies alternadas e respiro no bloco "caminho 2 · moldes internos" do index.css */}
      <main className="educational-content">
        {foldEducationalSections(
          children,
          <InlineConsultCTA
            title="Quer conversar sobre o seu caso?"
            note="A avaliação é individual. Atendimento presencial em São Paulo e Campinas, ou por teleconsulta."
            href={whatsappCtaUrl}
            onClick={() => trackWhatsAppClick(`educational_mid_${pageSlug}`)}
          />,
        )}
      </main>

      <section className="border-y border-[#E7E1DA] bg-[#FCFAF7] py-10 dark:bg-card">
        <div className="container flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div>
            <h2 className="text-lg text-[#2E2520] dark:text-foreground">Compartilhe informação confiável</h2>
            <p className="mt-1 text-sm text-[#4A3A30] dark:text-foreground/70">Ajude outras pessoas a encontrar conteúdo médico educativo.</p>
          </div>
          <SocialShareButtons title={title} text={description} source={`educational_${pageSlug}`} />
        </div>
      </section>

      {/* CTA */}
      <section className="bg-[#2E2520] py-14 lg:py-24">
        <div className="container text-center">
          <h2 className="text-2xl lg:text-3xl text-white mb-3 font-serif">
            Cada caso pede uma avaliação própria
          </h2>
          <p className="text-white/65 text-sm mb-6 max-w-lg mx-auto">
            Na consulta, o Dr. Felipe de Bulhões ouve a sua história, examina, explica
            as opções com base nas diretrizes atuais e decide o caminho junto com você.
            Atendimento presencial em São Paulo e Campinas, ou por teleconsulta.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <CTAButtonWithAnimation
              href={doctoraliaUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleDoctoraliaClick}
              loadingText="Abrindo agenda…"
              className="px-6 h-11"
            >
              Agendar Consulta
            </CTAButtonWithAnimation>
            <CTAButtonWithAnimation
              href={whatsappCtaUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackWhatsAppClick(`educational_${pageSlug}`)}
              loadingText="Abrindo WhatsApp…"
              variant="outline"
              className="border-white/20 text-white hover:bg-white/10 hover:text-white px-6 h-11"
            >
              WhatsApp
            </CTAButtonWithAnimation>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0F2A3F] py-8">
        <div className="container text-center">
          <p className="text-[#F7F5F2]/75 text-sm mb-4">
            Conteúdo médico de responsabilidade do Dr. Felipe de Bulhões Ojeda — CRM-SP 202291 · RQE 146538 (Urologia) · RQE 114019 (Cirurgia Geral).
            {reviewDate && ` Revisado em ${formatMedicalReviewDate(reviewDate)}.`}
          </p>
          <div aria-hidden="true" className="mx-auto mb-4 h-px w-12 bg-[#C9B6A3]" />
          <p className="text-[#F7F5F2]/70 text-sm">
            &copy; {new Date().getFullYear()} Dr. Felipe de Bulhões — Urologista | CRM-SP 202291
          </p>
          <p className="text-[#F7F5F2]/70 text-[13px] mt-2">
            Este conteúdo é informativo e não substitui a consulta médica. Procure sempre um especialista.
          </p>
        </div>
      </footer>

      <MobileBottomBar source={pageSlug} />
      <WhatsAppButton
        message={
          isIntimateTopic(pageSlug)
            ? NEUTRAL_WHATSAPP_MESSAGE
            : `Olá! Vi a página sobre ${title} e gostaria de agendar uma consulta com o Dr. Felipe de Bulhões.`
        }
        source={`educational_${pageSlug}`}
      />
    </div>
  );
}
