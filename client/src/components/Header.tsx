/*
 * Design: Dr. Felipe de Bulhões — Identidade Visual
 * Header: Fixed top nav, Azul do Nilo (#1C3D5A) + Cobre (#B87333) accent
 * Tipografia: Callingstone (títulos) + Roboto (corpo)
 */
import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Menu, X, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import { trackCtaClick } from "@/lib/analytics";
import ThemeToggle from "@/components/ThemeToggle";
import { SiteSearchButton } from "@/components/SiteSearch";

const mainNavLinks = [
  { label: "Início", href: "#inicio" },
  { label: "Sobre", href: "/sobre" },
  { label: "Especialidades", href: "#especialidades" },

  { label: "Consultórios", href: "/consultorios" },
  { label: "Blog", href: "/blog" },
  { label: "Contato", href: "/contato" },
];

const quickLinks = [
  { label: "Primeira Consulta", href: "/primeira-consulta" },
];

const educationalLinks = [
  { label: "Próstata Aumentada (HPB)", href: "/educativo/hiperplasia-prostatica" },
  { label: "Tratamentos para HPB", href: "/educativo/tratamentos-hpb" },
  { label: "Cirurgias Minimamente Invasivas", href: "/educativo/cirurgias-minimamente-invasivas" },
  { label: "Cálculos Renais", href: "/educativo/calculos-renais" },
  { label: "Câncer de Próstata", href: "/educativo/cancer-prostata" },
  { label: "Exame de Próstata", href: "/educativo/exame-prostata" },
  { label: "Disfunção Erétil", href: "/educativo/disfuncao-eretil" },
  { label: "Hipogonadismo e Testosterona", href: "/educativo/hipogonadismo" },
  { label: "Síndrome Metabólica", href: "/educativo/sindrome-metabolica" },
  { label: "Infecção Urinária no Homem", href: "/educativo/infeccao-urinaria" },
  { label: "Urodinâmica", href: "/educativo/urodinamica" },
  { label: "Procedimentos Urológicos", href: "/educativo/procedimentos-andrologicos" },
  { label: "Biópsia de Próstata", href: "/educativo/biopsia-prostata" },
  { label: "Vasectomia", href: "/educativo/vasectomia" },
  { label: "Litotripsia a Laser", href: "/educativo/litotripsia-laser" },
  { label: "Cirurgia Robótica", href: "/educativo/cirurgia-robotica" },
  { label: "Câncer de Bexiga", href: "/educativo/cancer-bexiga" },
  { label: "Tratamento do Câncer de Próstata", href: "/educativo/tratamento-cancer-prostata" },
  { label: "Incontinência Urinária", href: "/educativo/incontinencia-urinaria" },
  { label: "Infertilidade Masculina", href: "/educativo/infertilidade-masculina" },
  { label: "Doença de Peyronie", href: "/educativo/doenca-peyronie" },
  { label: "Prótese Peniana", href: "/educativo/protese-peniana" },
  { label: "Preenchimento Peniano (Ácido Hialurônico)", href: "/preenchimento-peniano" },
  { label: "Guia: Engrossamento Peniano", href: "/educativo/engrossamento-peniano" },
  { label: "Orientações Pré-Operatórias", href: "/educativo/orientacoes-pre-operatorias" },
  { label: "Orientações Pós-Operatórias", href: "/educativo/orientacoes-pos-operatorias" },
  { label: "Canetas Emagrecedoras (GLP-1)", href: "/guia-glp1" },
];

interface HeaderProps {
  /** Mantém as âncoras na própria página durante a avaliação visual privada. */
  previewMode?: boolean;
  /** Destino do logotipo durante uma prévia visual privada. */
  previewHref?: string;
}

export default function Header({ previewMode = false, previewHref = "/preview-paleta" }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [eduOpen, setEduOpen] = useState(false);
  const [mobileEduOpen, setMobileEduOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const usesSolidSurface = true;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setEduOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const isHomePage = typeof window !== "undefined" && window.location.pathname === "/";

  const handleNavClick = (href: string) => {
    setMobileOpen(false);
    if (href.startsWith("#")) {
      if (!isHomePage && !previewMode) {
        window.location.href = "/" + href;
        return;
      }
      const id = href.replace("#", "");
      const el = document.getElementById(id);
      if (el) {
        const headerOffset = 96;
        const elementPosition = el.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.scrollY - headerOffset;
        window.scrollTo({ top: offsetPosition, behavior: "smooth" });
      }
    }
  };

  return (
    <header
      className={`fixed ${previewMode ? "top-10 sm:top-0" : "top-0"} left-0 right-0 z-50 transition-[background-color,box-shadow,border-color] duration-200 motion-reduce:transition-none ${
        usesSolidSurface
          ? "bg-white/95 dark:bg-card/95 backdrop-blur-md shadow-sm border-b border-[#C4C4C4]/30"
          : "bg-transparent"
      }`}
    >
      <div className="container flex items-center justify-between h-20 lg:h-24">
        {/* Logo */}
          <a href={previewMode ? previewHref : "/"} className="flex shrink-0 items-center gap-2 group">
          <img
            loading="eager"
            decoding="async"
            src="/brand/logo-site-fundo-claro.png"
            alt="Dr. Felipe de Bulhões - Urologista"
            className="h-12 2xl:h-14 w-auto max-w-none transition-opacity duration-200 motion-reduce:transition-none"
          />
        </a>

        {/* Desktop Nav */}
        <nav className="hidden xl:flex items-center gap-0.5 whitespace-nowrap">
          {mainNavLinks.slice(0, 3).map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => handleNavClick(link.href)}
              className={`px-2.5 py-2 text-[13px] font-medium transition-colors rounded-md ${
                usesSolidSurface
                  ? "text-[#1C3D5A] dark:text-foreground/70 hover:text-[#1C3D5A] dark:text-foreground hover:bg-[#1C3D5A]/5"
                  : "text-white/80 hover:text-white hover:bg-white/10"
              }`}
            >
              {link.label}
            </a>
          ))}

          {/* Educativo Dropdown */}
          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              onClick={() => setEduOpen(!eduOpen)}
              onMouseEnter={() => setEduOpen(true)}
              aria-expanded={eduOpen}
              aria-haspopup="true"
              className={`flex items-center gap-1 px-2.5 py-2 text-[13px] font-medium transition-colors rounded-md ${
                usesSolidSurface
                  ? "text-[#1C3D5A] dark:text-foreground/70 hover:text-[#1C3D5A] dark:text-foreground hover:bg-[#1C3D5A]/5"
                  : "text-white/80 hover:text-white hover:bg-white/10"
              }`}
            >
              Educativo
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${eduOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Fica sempre no HTML, para os links dos guias existirem sem clique. */}
            <motion.div
              initial={false}
              animate={eduOpen ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
              transition={{ duration: 0.15 }}
              onMouseLeave={() => setEduOpen(false)}
              className={`absolute top-full left-0 mt-1 w-72 bg-white dark:bg-card rounded-xl shadow-xl border border-[#1C3D5A]/8 overflow-hidden py-2 ${
                eduOpen ? "" : "invisible pointer-events-none"
              }`}
                >
                  {educationalLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setEduOpen(false)}
                    >
                      <div className="px-4 py-2.5 text-sm text-[#1C3D5A] dark:text-foreground/70 hover:bg-[#B87333]/5 hover:text-[#B87333] transition-colors cursor-pointer">
                        {link.label}
                      </div>
                    </Link>
                  ))}
            </motion.div>
          </div>

          {quickLinks.map((link) => (
            link.href.startsWith("/") ? (
              <Link key={link.href} href={link.href}>
                <span className={`px-2.5 py-2 text-[13px] font-medium transition-colors rounded-md cursor-pointer ${
                  usesSolidSurface
                    ? "text-[#B87333] hover:text-[#8B5A2B] hover:bg-[#B87333]/5"
                    : "text-[#D4884A] hover:text-white hover:bg-white/10"
                }`}>
                  {link.label}
                </span>
              </Link>
            ) : (
              <a
                key={link.href}
                href={link.href}
                onClick={() => handleNavClick(link.href)}
                className={`px-2.5 py-2 text-[13px] font-medium transition-colors rounded-md ${
                  usesSolidSurface
                    ? "text-[#1C3D5A] dark:text-foreground/70 hover:text-[#1C3D5A] dark:text-foreground hover:bg-[#1C3D5A]/5"
                    : "text-white/80 hover:text-white hover:bg-white/10"
                }`}
              >
                {link.label}
              </a>
            )
          ))}

          {mainNavLinks.slice(3).map((link) => (
            <a
              key={link.href}
              href={link.href.startsWith("/") ? link.href : link.href}
              onClick={() => handleNavClick(link.href)}
              className={`px-2.5 py-2 text-[13px] font-medium transition-colors rounded-md ${
                usesSolidSurface
                  ? "text-[#1C3D5A] dark:text-foreground/70 hover:text-[#1C3D5A] dark:text-foreground hover:bg-[#1C3D5A]/5"
                  : "text-white/80 hover:text-white hover:bg-white/10"
              }`}
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* CTA + Theme Toggle */}
        <div className="hidden xl:flex items-center gap-2">
          <SiteSearchButton className="min-h-11 min-w-11" />
          <ThemeToggle />
          <Link
            href="/agendamento"
            onClick={() => trackCtaClick("agendar_consulta", "header_desktop")}
          >
            <Button
              className="brand-espresso-primary-cta schedule-cta schedule-cta--primary bg-[#B87333] hover:bg-[#D4884A] text-white transition-[background-color,box-shadow,transform] duration-200 motion-reduce:transition-none hover:shadow-lg hover:shadow-[#B87333]/30 motion-safe:hover:-translate-y-0.5 rounded-md px-5 h-11 text-sm font-semibold shadow-md"
            >
              Agendar consulta
            </Button>
          </Link>
        </div>

        {/* Mobile: busca + menu */}
        <div className="xl:hidden flex items-center gap-1">
        <SiteSearchButton className="min-h-11 min-w-11" />
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? "Fechar menu" : "Abrir menu"}
          aria-expanded={mobileOpen}
          aria-controls="menu-celular"
          className={`xl:hidden inline-flex min-h-11 min-w-11 items-center justify-center p-2.5 rounded-md transition-colors ${
            usesSolidSurface ? "text-[#1C3D5A] dark:text-foreground" : "text-white"
          }`}
        >
          {mobileOpen ? <X className="w-6 h-6" aria-hidden="true" /> : <Menu className="w-6 h-6" aria-hidden="true" />}
        </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="menu-celular"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="xl:hidden bg-white dark:bg-card border-b border-[#C4C4C4]/30 overflow-hidden"
          >
            <nav className="container py-4 flex flex-col gap-1 max-h-[70vh] overflow-y-auto">
              {mainNavLinks.slice(0, 3).map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => handleNavClick(link.href)}
                  className="px-4 py-3 text-[#1C3D5A] dark:text-foreground font-medium text-sm rounded-md hover:bg-[#1C3D5A]/5 transition-colors"
                >
                  {link.label}
                </a>
              ))}

              {/* Mobile Educativo accordion */}
              <button
                type="button"
                onClick={() => setMobileEduOpen(!mobileEduOpen)}
                aria-expanded={mobileEduOpen}
                className="flex min-h-11 items-center justify-between px-4 py-3 text-[#1C3D5A] dark:text-foreground font-medium text-sm rounded-md hover:bg-[#1C3D5A]/5 transition-colors"
              >
                Conteúdo Educativo
                <ChevronDown className={`w-4 h-4 transition-transform ${mobileEduOpen ? 'rotate-180' : ''}`} />
              </button>
              <AnimatePresence>
                {mobileEduOpen && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    {educationalLinks.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => { setMobileOpen(false); setMobileEduOpen(false); }}
                      >
                        <div className="px-8 py-2.5 text-[#1C3D5A] dark:text-foreground/60 text-sm hover:text-[#B87333] transition-colors cursor-pointer">
                          {link.label}
                        </div>
                      </Link>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>

              <Link href="/primeira-consulta" onClick={() => setMobileOpen(false)}>
                <div className="px-4 py-3 text-[#B87333] font-semibold text-sm rounded-md hover:bg-[#B87333]/5 transition-colors cursor-pointer">
                  Primeira Consulta
                </div>
              </Link>

              {mainNavLinks.slice(3).map((link) => (
                <a
                  key={link.href}
                  href={link.href.startsWith("/") ? link.href : link.href}
                  onClick={() => handleNavClick(link.href)}
                  className="px-4 py-3 text-[#1C3D5A] dark:text-foreground font-medium text-sm rounded-md hover:bg-[#1C3D5A]/5 transition-colors"
                >
                  {link.label}
                </a>
              ))}

              {/* Theme Toggle Mobile */}
              <div className="flex items-center justify-between px-4 py-2 border-t border-[#C4C4C4]/20 mt-2">
                <span className="text-sm text-[#1C3D5A] dark:text-foreground/70">Tema</span>
                <ThemeToggle />
              </div>

              <Link
                href="/agendamento"
                onClick={() => {
                  trackCtaClick("agendar_consulta", "header_mobile");
                  setMobileOpen(false);
                }}
                className="mt-2"
              >
                <Button className="brand-espresso-primary-cta schedule-cta schedule-cta--primary h-12 w-full bg-[#B87333] hover:bg-[#D4884A] text-white transition-[background-color,box-shadow,transform] duration-200 motion-reduce:transition-none hover:shadow-lg hover:shadow-[#B87333]/30 motion-safe:hover:-translate-y-0.5">
                  Agendar consulta
                </Button>
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
