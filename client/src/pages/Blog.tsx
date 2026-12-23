/*
 * Design: Clinical Precision — Swiss Medical Design
 * Blog listing page with card grid layout
 */
import { motion } from "framer-motion";
import { Link } from "wouter";
import { SiteSearchButton } from "@/components/SiteSearch";
import { blogPosts } from "@/lib/blogData";
import { BlogSchema } from "@/components/SchemaMarkup";
import { Calendar, CalendarCheck, Clock, ArrowRight, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePageMeta } from "@/hooks/usePageMeta";
import SocialShareButtons from "@/components/SocialShareButtons";
import PageBreadcrumbs from "@/components/PageBreadcrumbs";
import MobileBottomBar from "@/components/MobileBottomBar";
import { CTAButtonWithAnimation } from "@/components/CTAButtonWithAnimation";
import { trackDoctoraliaClick, trackWhatsAppClick } from "@/lib/analytics";
import { getWhatsAppUrl } from "@/lib/tracking";

const doctoraliaUrl =
  "https://www.doctoralia.com.br/perfil/felipe-de-bulhoes?utm_source=site&utm_medium=blog&utm_campaign=blog-index";

export default function Blog() {
  usePageMeta({
    title: "Blog de Urologia",
    description: "Artigos sobre urologia, saúde do homem, câncer de próstata, vasectomia, cálculos renais e cirurgia robótica. Conteúdo baseado em evidências científicas (EAU, AUA). Dr. Felipe de Bulhões.",
    canonical: "https://felipebulhoes.com/blog",
  });

  return (
    <div className="min-h-screen bg-white dark:bg-card">
      <BlogSchema posts={blogPosts} />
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
            <Link href="/">
              <Button variant="outline" className="text-white border-white/20 hover:bg-white/10 bg-transparent">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Voltar ao Site
              </Button>
            </Link>
            <CTAButtonWithAnimation
              href={doctoraliaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="max-sm:hidden"
              onClick={() => trackDoctoraliaClick("blog_index_header")}
              loadingText="Abrindo agenda…"
              size="sm"
              icon={<CalendarCheck className="w-4 h-4" />}
            >
              Agendar Consulta
            </CTAButtonWithAnimation>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="blog-editorial-hero bg-gradient-to-b from-[#1C3D5A] to-[#0F3460] py-16 lg:py-24">
        <div className="container">
          <PageBreadcrumbs className="mb-7" />
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-2xl"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="h-px w-10 bg-[#D4884A]" />
              <span className="text-[#D4884A] text-sm font-semibold uppercase tracking-[0.15em]">
                Blog
              </span>
            </div>
            <h1 className="text-3xl lg:text-5xl text-white leading-tight mb-4">
              Saúde Urológica
              <span className="blog-editorial-accent block text-[#D4884A]">em Evidência</span>
            </h1>
            <p className="text-white/60 text-lg leading-relaxed">
              Artigos baseados em evidências científicas sobre prevenção, diagnóstico e
              tratamento das principais condições urológicas.
            </p>
            <div className="mt-6 flex items-center gap-3">
              <img
                src="/manus-storage/instagram_profile_bc867e99_9d4bb2af.webp"
                alt=""
                width={44}
                height={44}
                loading="eager"
                className="h-11 w-11 shrink-0 rounded-full border border-[#C9B6A3]/50 object-cover"
                onError={(event) => { event.currentTarget.style.display = "none"; }}
              />
              <p className="text-sm leading-relaxed text-white/75">
                Escrito por <span className="font-semibold text-white">Dr. Felipe de Bulhões</span> · Urologista
                <br />
                <span className="text-white/60">
                  CRM-SP 202291 · RQE 146538 ·{" "}
                  <Link href="/sobre" className="underline decoration-[#C9B6A3]/60 underline-offset-4 hover:text-white">
                    Sobre o médico
                  </Link>
                </span>
              </p>
            </div>
            <SocialShareButtons
              title="Blog de Urologia — Dr. Felipe de Bulhões"
              text="Artigos baseados em evidências sobre saúde urológica e saúde do homem."
              url="https://felipebulhoes.com/blog"
              source="blog_index"
              dark
              className="mt-7"
            />
          </motion.div>
        </div>
      </section>

      {/* Posts grid */}
      <section className="py-16 lg:py-24">
        <div className="container">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {blogPosts.map((post, i) => (
              <motion.article
                key={post.slug}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="group blog-editorial-card"
              >
                <Link href={`/blog/${post.slug}`}>
                  <div className="bg-white dark:bg-card rounded-xl border border-[#1C3D5A]/8 overflow-hidden hover:shadow-xl hover:shadow-[#1C3D5A]/5 transition-all duration-500 hover:-translate-y-1">
                    {/* Cover image */}
                    <div className="relative overflow-hidden aspect-[16/9] editorial-cover-frame">
                      <img
                        loading="lazy"
                        decoding="async"
                        src={post.coverImage}
                        alt={post.title}
                        className="editorial-cover-image w-full h-full object-cover"
                      />
                      <div className="editorial-cover-overlay" aria-hidden="true" />
                      <div className="absolute top-4 left-4 z-10">
                        <span className="bg-[#B87333] text-white text-xs font-semibold px-3 py-1.5 rounded-md">
                          {post.category}
                        </span>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-6">
                      <div className="flex items-center gap-4 text-xs text-[#1C3D5A] dark:text-foreground/40 mb-3">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5" />
                          {post.date}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5" />
                          {post.readTime}
                        </span>
                      </div>

                      <h2 className="text-lg font-semibold text-[#1C3D5A] dark:text-foreground leading-snug mb-3 group-hover:text-[#B87333] transition-colors line-clamp-2">
                        {post.title}
                      </h2>

                      <p className="text-sm text-[#1C3D5A] dark:text-foreground/50 leading-relaxed mb-4 line-clamp-3">
                        {post.excerpt}
                      </p>

                      <div className="flex items-center gap-2 text-[#B87333] text-sm font-medium">
                        Ler artigo
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.article>
            ))}
          </div>

          {/* Empty state hint for future posts */}
          {blogPosts.length <= 1 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="mt-12 text-center"
            >
              <p className="text-[#1C3D5A] dark:text-foreground/30 text-sm">
                Novos artigos serão publicados em breve. Acompanhe também pelo{" "}
                <a
                  href="https://www.instagram.com/drfelipebulhoes/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#B87333] hover:underline"
                >
                  Instagram
                </a>.
              </p>
            </motion.div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-gradient-to-br from-[#1C3D5A] to-[#0F3460]">
        <div className="container text-center">
          <h2 className="text-2xl lg:text-3xl text-white mb-3 font-serif">
            Leu e ficou com dúvida sobre o seu caso?
          </h2>
          <p className="text-white/65 text-sm mb-6 max-w-lg mx-auto">
            Os artigos explicam o assunto de forma geral. Na consulta, o Dr. Felipe de Bulhões
            avalia a sua situação e conversa sobre as opções. Atendimento presencial em
            São Paulo e Campinas, ou por teleconsulta.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <CTAButtonWithAnimation
              href={doctoraliaUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackDoctoraliaClick("blog_index_cta")}
              loadingText="Abrindo agenda…"
              className="px-6 h-11"
            >
              Agendar Consulta
            </CTAButtonWithAnimation>
            <CTAButtonWithAnimation
              href={getWhatsAppUrl({ page: "blog" })}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackWhatsAppClick("blog_index_cta")}
              loadingText="Abrindo WhatsApp…"
              variant="outline"
              className="border-white/20 text-white hover:bg-white/10 hover:text-white px-6 h-11"
            >
              WhatsApp
            </CTAButtonWithAnimation>
          </div>
        </div>
      </section>

      {/* Footer mini */}
      <footer className="bg-[#0F2A3F] py-8">
        <div className="container text-center">
          <p className="text-white/70 text-sm mb-3">
            Conteúdo médico de responsabilidade do Dr. Felipe de Bulhões Ojeda — CRM-SP 202291 · RQE 146538 (Urologia) · RQE 114019 (Cirurgia Geral).
          </p>
          <p className="text-white/30 text-sm">
            &copy; {new Date().getFullYear()} Dr. Felipe de Bulhões — Urologista | CRM-SP 202291
          </p>
          <p className="text-white/40 text-xs mt-2 pb-16 md:pb-0">
            Este conteúdo é informativo e não substitui a consulta médica.
          </p>
        </div>
      </footer>

      <MobileBottomBar source="blog_index" />
    </div>
  );
}
