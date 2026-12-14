/**
 * Cabeçalho único das páginas internas (caminho 2 · moldes internos).
 *
 * Claro (#F7F5F2) com filete inferior #E7E1DA, logotipo oficial, busca com alvo
 * de 44 px e um CTA compacto "Agendar" em Café. Não tem "Voltar": a trilha
 * (PageBreadcrumbs) logo abaixo cumpre esse papel.
 *
 * O rastreio fica com quem usa: cada página passa o próprio href e o próprio
 * onClick, para os rótulos (educational_*, blog_post_header, location_header_*)
 * continuarem os mesmos. Link interno vira <Link> com as classes do botão,
 * nunca <Link><Button>.
 */
import type { ReactNode } from "react";
import { Link } from "wouter";
import { SiteSearchButton } from "@/components/SiteSearch";
import { CTAButtonWithAnimation } from "@/components/CTAButtonWithAnimation";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const LOGO_SRC = "/brand/logo-site-fundo-claro.png";

interface InternalHeaderProps {
  /** Destino do "Agendar". Começando com "/" vira link interno; senão abre em nova aba. */
  ctaHref: string;
  ctaLabel?: ReactNode;
  onCtaClick?: () => void;
  loadingText?: ReactNode;
  /** Classes extras do <header> (ganchos de estilo e de teste de cada molde). */
  className?: string;
}

export default function InternalHeader({
  ctaHref,
  ctaLabel = "Agendar",
  onCtaClick,
  loadingText = "Abrindo…",
  className,
}: InternalHeaderProps) {
  const isInternal = ctaHref.startsWith("/");
  const ctaClass = "internal-header-cta h-11 px-4 text-sm";

  return (
    <header
      className={cn(
        "internal-header sticky top-0 z-50 border-b border-[#E7E1DA] bg-[#F7F5F2]",
        className,
      )}
    >
      <div className="container flex items-center justify-between gap-3 py-3">
        <Link href="/" className="flex min-h-11 min-w-0 shrink items-center">
          <img
            loading="eager"
            src={LOGO_SRC}
            alt="Dr. Felipe de Bulhões - Urologista"
            width={1600}
            height={399}
            className="h-10 w-auto sm:h-12 lg:h-14"
          />
        </Link>
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <SiteSearchButton className="text-[#2E2520]" />
          {isInternal ? (
            <Link
              href={ctaHref}
              onClick={onCtaClick}
              className={cn(
                buttonVariants({ size: "sm" }),
                "schedule-cta schedule-cta--secondary font-semibold",
                ctaClass,
              )}
            >
              {ctaLabel}
            </Link>
          ) : (
            <CTAButtonWithAnimation
              href={ctaHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onCtaClick}
              loadingText={loadingText}
              variant="secondary"
              size="sm"
              className={ctaClass}
            >
              {ctaLabel}
            </CTAButtonWithAnimation>
          )}
        </div>
      </div>
    </header>
  );
}
