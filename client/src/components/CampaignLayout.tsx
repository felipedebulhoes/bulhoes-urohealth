/**
 * Design: Clinical Precision — Swiss Medical Design
 * Layout para landing pages de campanha Google Ads
 * Foco em conversão: CTAs parametrizados, tracking avançado, WhatsApp por campanha
 */
import { useEffect } from "react";
import { getIndexedDocumentMeta } from "@shared/pageMetadata";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { Phone, Calendar, Shield, Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import WhatsAppButton from "./WhatsAppButton";
import MobileBottomBar from "./MobileBottomBar";
import { trackEducationalPageView, trackDoctoraliaClick, trackWhatsAppClick } from "@/lib/analytics";
import { getWhatsAppUrl } from "@/lib/tracking";
import { MedicalPageSchema } from "@/components/SchemaMarkup";
import { CTAButtonWithAnimation } from "@/components/CTAButtonWithAnimation";
import SocialShareButtons from "@/components/SocialShareButtons";
import PageBreadcrumbs from "@/components/PageBreadcrumbs";

interface CampaignLayoutProps {
  title: string;
  subtitle: string;
  description: string;
  campaignSlug: string; // ex: "vasectomia-sem-bisturi"
  accentColor?: string;
  metaTitle?: string;
  metaDescription?: string;
  ogImage?: string; // URL do banner Open Graph
  medicalCondition?: string;
  medicalProcedure?: string;
  trustBadges?: string[];
  children: React.ReactNode;
}

export default function CampaignLayout({
  title,
  subtitle,
  description,
  campaignSlug,
  accentColor = "#C9B6A3",
  metaTitle,
  metaDescription,
  ogImage,
  medicalCondition,
  medicalProcedure,
  trustBadges = ["Formado pelo Instituto D'Or", "CRM-SP 202291", "Atendimento Particular"],
  children,
}: CampaignLayoutProps) {
  const [currentPath] = useLocation();
  const whatsappUrl = getWhatsAppUrl({ page: campaignSlug });
  const doctoraliaUrl = `https://www.doctoralia.com.br/perfil/felipe-de-bulhoes?utm_source=site&utm_medium=campaign&utm_campaign=${campaignSlug}`;

  useEffect(() => {
    // Nas páginas indexáveis, vale o mesmo título e descrição do servidor.
    const indexed = getIndexedDocumentMeta(window.location.pathname);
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

    // Open Graph meta tags
    if (ogImage) {
      const ogImageTag = document.querySelector('meta[property="og:image"]');
      if (ogImageTag) {
        ogImageTag.setAttribute("content", ogImage);
      } else {
        const newOgImageTag = document.createElement("meta");
        newOgImageTag.setAttribute("property", "og:image");
        newOgImageTag.setAttribute("content", ogImage);
        document.head.appendChild(newOgImageTag);
      }

      const ogTitleTag = document.querySelector('meta[property="og:title"]');
      if (ogTitleTag) {
        ogTitleTag.setAttribute("content", pageTitle);
      } else {
        const newOgTitleTag = document.createElement("meta");
        newOgTitleTag.setAttribute("property", "og:title");
        newOgTitleTag.setAttribute("content", pageTitle);
        document.head.appendChild(newOgTitleTag);
      }

      const ogDescTag = document.querySelector('meta[property="og:description"]');
      if (ogDescTag) {
        ogDescTag.setAttribute("content", metaDesc);
      } else {
        const newOgDescTag = document.createElement("meta");
        newOgDescTag.setAttribute("property", "og:description");
        newOgDescTag.setAttribute("content", metaDesc);
        document.head.appendChild(newOgDescTag);
      }
    }

    trackEducationalPageView(title, window.location.pathname);

    return () => {
      document.title = "Dr. Felipe de Bulhões | Urologista em São Paulo e Campinas";
    };
  }, [title, description, metaTitle, metaDescription, ogImage]);

  const handleDoctoraliaClick = () => {
    trackDoctoraliaClick(`campaign_${campaignSlug}`);
  };

  const handleWhatsAppClick = () => {
    trackWhatsAppClick(`campaign_${campaignSlug}`);
  };

  const scrollToSchedule = () => {
    const shouldReduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("agendamento")?.scrollIntoView({
      behavior: shouldReduceMotion ? "auto" : "smooth",
    });
  };

  return (
    <div className="brand-campaign-page min-h-screen bg-white dark:bg-card">
      {/* Schema Markup */}
      <MedicalPageSchema
        title={metaTitle || title}
        description={metaDescription || description}
        path={currentPath}
        medicalCondition={medicalCondition || title}
        medicalProcedure={medicalProcedure}
      />

      {/* Header — minimal, focused on conversion */}
      <header className="brand-campaign-header bg-[#F7F5F2] py-4 sticky top-0 z-50 border-b border-[#2E2520]/10">
        <div className="container flex items-center justify-between">
          <Link href="/">
            <img
              loading="eager"
              decoding="async"
              src="/brand/logo-site-fundo-claro.png"
              alt="Dr. Felipe de Bulhões - Urologista"
              className="h-10 lg:h-12 w-auto"
            />
          </Link>
          <div className="flex items-center gap-2">
            <a
              href="#agendamento"
              onClick={(e) => {
                e.preventDefault();
                scrollToSchedule();
              }}
              className="hidden sm:block"
            >
              <Button variant="outline" className="brand-campaign-outline text-[#2E2520] border-[#4A3A30]/35 hover:bg-[#4A3A30]/10 bg-transparent text-sm">
                <Phone className="w-4 h-4 mr-1.5" />
                WhatsApp
              </Button>
            </a>
            <a
              href="#agendamento"
              onClick={(e) => {
                e.preventDefault();
                scrollToSchedule();
                handleDoctoraliaClick();
              }}
            >
              <Button className="brand-espresso-primary-cta schedule-cta schedule-cta--primary bg-[#C9B6A3] hover:bg-[#4A3A30] text-white text-sm">
                <Calendar className="w-4 h-4 mr-1.5" />
                Agendar
              </Button>
            </a>
          </div>
        </div>
      </header>

      {/* Hero — editorial, high-impact */}
      <section className="brand-campaign-hero brand-dark-surface bg-gradient-to-b from-[#1C3D5A] via-[#0F3460] to-[#0D2847] py-16 lg:py-24">
        <div className="container">
          <PageBreadcrumbs className="mb-7" />
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="h-px w-10" style={{ backgroundColor: accentColor }} />
              <span
                className="text-sm font-semibold uppercase tracking-[0.15em] text-[#C9B6A3]"
              >
                {subtitle}
              </span>
            </div>
            <h1 className="text-3xl lg:text-5xl text-white leading-tight mb-4 font-serif">
              {title}
            </h1>
            <p className="text-white/60 text-lg leading-relaxed mb-8">{description}</p>

            {/* Trust badges */}
            <div className="flex flex-wrap items-center gap-4">
              {trustBadges.map((badge, i) => (
                <div key={i} className="flex items-center gap-2 text-white/50 text-sm">
                  {i === 0 ? <Award className="w-4 h-4 text-[#B87333]" /> : <Shield className="w-4 h-4 text-[#B87333]" />}
                  <span>{badge}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Content */}
      <main className="brand-campaign-content">{children}</main>

      <section className="brand-campaign-share border-t border-[#1C3D5A]/8 bg-[#F7F8F8] py-8 dark:bg-card">
        <div className="container flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div>
            <h2 className="text-lg font-semibold text-[#1C3D5A] dark:text-foreground">Este conteúdo pode ajudar alguém</h2>
            <p className="mt-1 text-sm text-[#1C3D5A]/55 dark:text-foreground/55">Compartilhe esta página com segurança.</p>
          </div>
          <SocialShareButtons title={title} text={description} source={`campaign_${campaignSlug}`} />
        </div>
      </section>

      {/* CTA Final — conversion-focused */}
      <section id="agendamento" className="brand-campaign-final-cta brand-dark-surface py-16 lg:py-20 bg-gradient-to-br from-[#1C3D5A] to-[#0F3460]">
        <div className="container text-center max-w-2xl">
          <h2 className="text-2xl lg:text-3xl text-white mb-3 font-serif">
            Agende sua avaliação
          </h2>
          <p className="text-white/50 text-sm mb-8 leading-relaxed">
            O Dr. Felipe de Bulhões oferece atendimento individualizado em São Paulo e Campinas.
            Consulta presencial ou teleconsulta — escolha o formato mais conveniente.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <CTAButtonWithAnimation
              href={doctoraliaUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleDoctoraliaClick}
              loadingText="Abrindo agenda…"
              icon={<Calendar className="w-5 h-5" />}
              className="schedule-cta schedule-cta--primary px-8 h-12 text-base"
            >
              Agendar pelo Doctoralia
            </CTAButtonWithAnimation>
            <CTAButtonWithAnimation
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleWhatsAppClick}
              loadingText="Abrindo WhatsApp…"
              icon={<Phone className="w-5 h-5" />}
              variant="outline"
              className="schedule-cta schedule-cta--outline border-[#25D366]/30 text-white hover:bg-[#25D366]/10 hover:text-white px-8 h-12 text-base"
            >
              WhatsApp
            </CTAButtonWithAnimation>
          </div>
          <p className="text-white/30 text-xs mt-6">
            Atendimento particular · Campinas Day Hospital · CULT Clinic (Vila Olímpia, SP) · Teleconsulta
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="brand-campaign-footer brand-dark-surface bg-[#0F2A3F] py-8">
        <div className="container text-center">
          <p className="text-white/30 text-sm">
            &copy; {new Date().getFullYear()} Dr. Felipe de Bulhões — Urologista | CRM-SP 202291
          </p>
          <p className="text-white/20 text-xs mt-2">
            Este conteúdo é informativo e não substitui a consulta médica. Procure sempre um especialista.
          </p>
        </div>
      </footer>

      <MobileBottomBar source={campaignSlug} />
      <WhatsAppButton
        message={`Olá! Vi a página sobre ${title} e gostaria de agendar uma consulta com o Dr. Felipe de Bulhões.`}
        source={`campaign_${campaignSlug}`}
      />
    </div>
  );
}
