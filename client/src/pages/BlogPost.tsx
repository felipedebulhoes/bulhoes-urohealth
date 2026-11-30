import { trackDoctoraliaClick, trackWhatsAppClick } from "@/lib/analytics";
/*
 * Design: Clinical Precision — Swiss Medical Design
 * Blog post detail page with rich typography and reading experience
 */
import { useParams, Link } from "wouter";
import { SiteSearchButton } from "@/components/SiteSearch";
import { useEffect } from "react";
import { motion } from "framer-motion";
import { getPostBySlug } from "@/lib/blogData";
import { Calendar, Clock, ArrowLeft, CalendarCheck, MessageCircle, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import LightMarkdown from "@/components/LightMarkdown";
import { ArticleSchema } from "@/components/SchemaMarkup";
import { getWhatsAppUrl } from "@/lib/tracking";
import { CTAButtonWithAnimation } from "@/components/CTAButtonWithAnimation";
import SocialShareButtons from "@/components/SocialShareButtons";
import PageBreadcrumbs from "@/components/PageBreadcrumbs";
import MobileBottomBar from "@/components/MobileBottomBar";

export default function BlogPost() {
  const params = useParams<{ slug: string }>();
  const post = getPostBySlug(params.slug || "");

  const articleUrl = typeof window !== "undefined" ? `https://felipebulhoes.com/blog/${params.slug}` : "";
  const articleTitle = post?.title || "";
  const articleExcerpt = post?.excerpt || "";

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [params.slug]);

  if (!post) {
    return (
      <div className="min-h-screen bg-white dark:bg-card flex flex-col items-center justify-center">
        <h1 className="text-2xl text-[#1C3D5A] dark:text-foreground mb-4">Artigo não encontrado</h1>
        <Link href="/blog">
          <Button variant="outline">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar ao Blog
          </Button>
        </Link>
      </div>
    );
  }

  // Parse date string to ISO format for schema
  const parseDate = (dateStr: string): string => {
    const months: Record<string, string> = {
      "Janeiro": "01", "Fevereiro": "02", "Março": "03", "Abril": "04",
      "Maio": "05", "Junho": "06", "Julho": "07", "Agosto": "08",
      "Setembro": "09", "Outubro": "10", "Novembro": "11", "Dezembro": "12",
    };
    const match = dateStr.match(/(\d+)\s+de\s+(\w+)\s+de\s+(\d{4})/);
    if (match) {
      const [, day, month, year] = match;
      return `${year}-${months[month] || "01"}-${day.padStart(2, "0")}`;
    }
    return "2026-04-01";
  };

  return (
    <div className="min-h-screen bg-white dark:bg-card">
      {/* Schema Markup for SEO */}
      <ArticleSchema
        title={post.title}
        description={post.excerpt}
        slug={params.slug || ""}
        datePublished={parseDate(post.date)}
        coverImage={post.coverImage}
        authorName={post.author.name}
        authorCredentials={post.author.credentials}
        readTime={post.readTime}
        category={post.category}
      />

      {/* Header bar */}
      <header className="blog-editorial-header bg-[#1C3D5A] py-4 sticky top-0 z-50">
        <div className="container flex items-center justify-between">
          <Link href="/">
            <img
              loading="eager"
              decoding="async"
              src="/brand/logo-site-fundo-escuro.png"
              alt="Dr. Felipe de Bulhões - Urologista"
              className="h-12 lg:h-14 w-auto"
            />
          </Link>
          <div className="flex items-center gap-3">
            <SiteSearchButton className="text-white hover:bg-white/10" />
            <Link href="/blog">
              <Button variant="outline" className="text-white border-white/20 hover:bg-white/10 bg-transparent">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Blog
              </Button>
            </Link>
            <CTAButtonWithAnimation
              href={`https://www.doctoralia.com.br/felipe-de-bulhoes-ojeda-2/urologista/campinas?utm_source=site&utm_medium=blog&utm_campaign=blog-header`}
              target="_blank"
              rel="noopener noreferrer"
              className="max-sm:hidden"
              onClick={() => trackDoctoraliaClick("blog_post_header")}
              loadingText="Abrindo agenda…"
              size="sm"
              icon={<CalendarCheck className="w-4 h-4" />}
            >
              Agendar Consulta
            </CTAButtonWithAnimation>
          </div>
        </div>
      </header>

      {/* Cover image */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="relative h-[40vh] lg:h-[50vh] overflow-hidden editorial-cover-frame"
      >
        <img
          loading="eager"
          fetchPriority="high"
          decoding="async"
          src={post.coverImage}
          alt={post.title}
          className="editorial-cover-image w-full h-full object-cover"
        />
        <div className="editorial-cover-overlay" aria-hidden="true" />

        {/* Title overlay */}
        <div className="absolute bottom-0 left-0 right-0 pb-10 lg:pb-14">
          <div className="container">
            <PageBreadcrumbs className="mb-6" />
            <span className="inline-block bg-[#B87333] text-white text-xs font-semibold px-3 py-1.5 rounded-md mb-4">
              {post.category}
            </span>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl text-white leading-tight max-w-4xl">
              {post.title}
            </h1>
          </div>
        </div>
      </motion.div>

      {/* Article meta + content */}
      <article className="py-10 lg:py-16">
        <div className="container">
          <div className="max-w-3xl mx-auto">
            {/* Meta bar */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              className="flex flex-wrap items-center justify-between gap-4 pb-8 mb-8 border-b border-[#1C3D5A]/8"
            >
              <div className="flex items-center gap-4">
                <img
                  loading="lazy"
                  decoding="async"
                  src={post.author.avatar}
                  alt={post.author.name}
                  className="w-12 h-12 rounded-full object-cover border-2 border-[#B87333]/20"
                />
                <div>
                  <p className="text-sm font-semibold text-[#1C3D5A] dark:text-foreground">{post.author.name}</p>
                  <p className="text-xs text-[#1C3D5A] dark:text-foreground/40">{post.author.credentials}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 text-xs text-[#1C3D5A] dark:text-foreground/40">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  {post.date}
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  {post.readTime}
                </span>
              </div>
            </motion.div>

            {/* Article body */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="prose prose-lg max-w-none
                prose-headings:text-[#1C3D5A] dark:text-foreground prose-headings:font-serif
                prose-h2:text-2xl prose-h2:mt-10 prose-h2:mb-4
                prose-h3:text-xl prose-h3:mt-8 prose-h3:mb-3
                prose-p:text-[#1C3D5A] dark:text-foreground/70 prose-p:leading-relaxed
                prose-strong:text-[#1C3D5A] dark:text-foreground/90
                prose-li:text-[#1C3D5A] dark:text-foreground/70
                prose-a:text-[#B87333] prose-a:no-underline hover:prose-a:underline
                prose-hr:border-[#1C3D5A]/8
                prose-ol:text-[#1C3D5A] dark:text-foreground/70
                prose-ul:text-[#1C3D5A] dark:text-foreground/70
              "
            >
              <LightMarkdown>{post.content}</LightMarkdown>
            </motion.div>

            <aside className="mt-10 rounded-xl border border-[#2E2520]/12 bg-[#F7F5F2] p-5 sm:p-6 dark:border-border dark:bg-card">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-base font-semibold text-[#2E2520] dark:text-foreground">
                    Este texto informa, mas não substitui a consulta.
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[#4A3A30] dark:text-foreground/70">
                    Se você se identificou com o que leu, vale conversar sobre o seu caso com o Dr. Felipe de Bulhões.
                  </p>
                </div>
                <a
                  href={getWhatsAppUrl({ page: `blog-${params.slug || "post"}` })}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackWhatsAppClick("blog_post_inline")}
                  className="schedule-cta schedule-cta--primary inline-flex shrink-0 items-center justify-center gap-2 rounded-md border border-[#2E2520]/10 bg-[#C9B6A3] px-5 py-3 text-sm font-semibold text-[#2E2520]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Falar no WhatsApp
                </a>
              </div>
            </aside>

            {/* Share buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.45 }}
              className="mt-12 pt-8 border-t border-[#1C3D5A]/8"
            >
              <p className="text-sm font-semibold text-[#1C3D5A] dark:text-foreground mb-4">Compartilhe este artigo</p>
              <SocialShareButtons
                title={articleTitle}
                text={articleExcerpt}
                url={articleUrl}
                source={`blog_${params.slug || "post"}`}
              />
            </motion.div>

            {/* CTA — Agendamento Doctoralia */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="mt-14 relative overflow-hidden rounded-2xl"
            >
              {/* Background */}
              <div className="absolute inset-0 bg-gradient-to-br from-[#1C3D5A] via-[#0F3460] to-[#1C3D5A]" />
              <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '24px 24px' }} />

              <div className="relative p-8 lg:p-12">
                {/* Top accent */}
                <div className="flex items-center justify-center gap-2 mb-6">
                  <div className="h-px w-8 bg-[#B87333]" />
                  <span className="text-[#D4884A] text-xs font-semibold uppercase tracking-[0.2em]">Agende sua consulta</span>
                  <div className="h-px w-8 bg-[#B87333]" />
                </div>

                <h3 className="text-2xl lg:text-3xl text-white text-center mb-3 font-serif">
                  Tem dúvidas? Converse com um especialista.
                </h3>
                <p className="text-white/50 text-center text-sm lg:text-base mb-8 max-w-xl mx-auto leading-relaxed">
                  Agende uma consulta com o Dr. Felipe de Bulhões pelo Doctoralia.
                  Atendimento presencial em São Paulo e Campinas, ou por teleconsulta.
                </p>

                {/* Trust badges */}
                <div className="flex flex-wrap items-center justify-center gap-4 lg:gap-6 mb-8">
                  <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-lg px-4 py-2.5">
                    <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                    <span className="text-white text-sm font-medium">Nota 5.0</span>
                    <span className="text-white/40 text-xs">Doctoralia</span>
                  </div>
                  <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-lg px-4 py-2.5">
                    <CalendarCheck className="w-4 h-4 text-[#D4884A]" />
                    <span className="text-white text-sm font-medium">Agenda online</span>
                  </div>
                  <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-lg px-4 py-2.5">
                    <MessageCircle className="w-4 h-4 text-[#D4884A]" />
                    <span className="text-white text-sm font-medium">Teleconsulta</span>
                  </div>
                </div>

                {/* Buttons */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                  <CTAButtonWithAnimation
                    href="https://www.doctoralia.com.br/felipe-de-bulhoes-ojeda-2/urologista/campinas?utm_source=site&utm_medium=blog&utm_campaign=blog-post" onClick={() => trackDoctoraliaClick("blog_post")}
                    target="_blank"
                    rel="noopener noreferrer"
                    loadingText="Abrindo agenda…"
                    icon={<CalendarCheck className="w-5 h-5" />}
                    className="w-full sm:w-auto px-8 h-12 text-base font-semibold"
                  >
                    Agendar pelo Doctoralia
                  </CTAButtonWithAnimation>
                  <CTAButtonWithAnimation
                    href={getWhatsAppUrl({ page: "blog" })}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackWhatsAppClick("blog_post")}
                    loadingText="Abrindo WhatsApp…"
                    icon={<MessageCircle className="w-5 h-5" />}
                    variant="outline"
                    className="w-full sm:w-auto text-white border-white/20 hover:bg-white/10 hover:text-white px-8 h-12 text-base"
                  >
                    WhatsApp
                  </CTAButtonWithAnimation>
                </div>

                {/* Bottom note */}
                <p className="text-white/30 text-xs text-center mt-6">
                  CRM-SP 202291 · RQE 146538 / RQE 114019
                </p>
              </div>
            </motion.div>

            {/* Back to blog */}
            <div className="mt-10 text-center">
              <Link href="/blog">
                <Button variant="ghost" className="text-[#1C3D5A] dark:text-foreground/50 hover:text-[#1C3D5A] dark:text-foreground">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Voltar ao Blog
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </article>

      {/* Footer mini */}
      <footer className="bg-[#0F2A3F] py-8">
        <div className="container text-center">
          <p className="text-white/30 text-sm">
            &copy; {new Date().getFullYear()} Dr. Felipe de Bulhões — Urologista | CRM-SP 202291
          </p>
          <p className="text-white/40 text-xs mt-2 pb-16 md:pb-0">
            Este conteúdo é informativo e não substitui a consulta médica.
          </p>
        </div>
      </footer>

      <MobileBottomBar source={`blog-${params.slug || "post"}`} />
    </div>
  );
}
