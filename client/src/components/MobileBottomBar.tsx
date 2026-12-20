import { useState, useEffect, useRef } from "react";
import { Calendar, MessageCircle, ChevronDown, ChevronUp } from "lucide-react";
import { trackWhatsAppClick, trackDoctoraliaClick } from "@/lib/analytics";
import { getWhatsAppUrl } from "@/lib/tracking";

interface MobileBottomBarProps {
  source?: string;
  whatsappMessage?: string;
}

/**
 * Altura visível da barra (ou da aba recolhida), publicada no <html> para que o
 * aviso de cookies fique logo acima dela no celular, sem ser coberto.
 */
const BAR_OFFSET_VAR = "--mobile-bottom-bar-offset";

export default function MobileBottomBar({ source = "homepage", whatsappMessage }: MobileBottomBarProps) {
  const [manualHide, setManualHide] = useState(false);
  const [scrollHidden, setScrollHidden] = useState(false);
  const lastScrollY = useRef(0);
  const ticking = useRef(false);
  const navRef = useRef<HTMLElement>(null);
  const tabRef = useRef<HTMLDivElement>(null);

  const whatsappUrl = getWhatsAppUrl({ page: source });
  const doctoraliaUrl = `https://www.doctoralia.com.br/felipe-de-bulhoes-ojeda-2/urologista/campinas?utm_source=site&utm_medium=mobile-bar&utm_campaign=${source}`;

  useEffect(() => {
    const handleScroll = () => {
      if (ticking.current) return;
      ticking.current = true;

      requestAnimationFrame(() => {
        const currentScrollY = window.scrollY;
        const delta = currentScrollY - lastScrollY.current;

        // Scroll down more than 10px → hide
        if (delta > 10 && currentScrollY > 80) {
          setScrollHidden(true);
        }
        // Scroll up more than 10px → show
        else if (delta < -10) {
          setScrollHidden(false);
        }

        lastScrollY.current = currentScrollY;
        ticking.current = false;
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const update = () => {
      const visible = manualHide ? tabRef.current : navRef.current;
      root.style.setProperty(BAR_OFFSET_VAR, `${visible?.offsetHeight ?? 0}px`);
    };
    update();

    const observed = manualHide ? tabRef.current : navRef.current;
    const observer = typeof ResizeObserver !== "undefined" && observed ? new ResizeObserver(update) : null;
    if (observer && observed) observer.observe(observed);
    window.addEventListener("resize", update);

    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [manualHide]);

  useEffect(() => () => {
    document.documentElement.style.removeProperty(BAR_OFFSET_VAR);
  }, []);

  const isHidden = manualHide;

  return (
    <>
      {/* Aba recolhida: continua levando ao WhatsApp e permite reabrir a barra (alvos de 44 px). */}
      {manualHide && (
        <div
          ref={tabRef}
          className="fixed bottom-0 right-3 z-50 md:hidden flex items-center gap-1 px-1 pt-1 safe-area-pb bg-[#F7F5F2] border border-b-0 border-[#E7E1DA] rounded-t-xl shadow-[0_-2px_8px_rgba(46,37,32,0.08)]"
        >
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackWhatsAppClick(`mobile_bar_${source}`)}
            aria-label="Abrir WhatsApp"
            className="mobile-contact-action mobile-contact-action--whatsapp flex items-center justify-center w-11 h-11 rounded-md active:bg-[#E7E1DA] focus-visible:outline-none"
          >
            <span className="w-9 h-9 rounded-full bg-[#147A3F] flex items-center justify-center">
              <MessageCircle className="w-5 h-5 text-white fill-white" aria-hidden="true" />
            </span>
          </a>
          <button
            type="button"
            onClick={() => { setManualHide(false); setScrollHidden(false); }}
            className="flex items-center justify-center w-11 h-11 rounded-md text-[#4A3A30] active:bg-[#E7E1DA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8D7B6B] focus-visible:ring-offset-2"
            aria-label="Mostrar barra de contato"
          >
            <ChevronUp className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      )}

      <div
        className={`fixed bottom-0 left-0 right-0 z-50 md:hidden transition-transform duration-300 ease-in-out ${
          isHidden ? "translate-y-full pointer-events-none" : "translate-y-0"
        }`}
        aria-hidden={isHidden || undefined}
        inert={isHidden || undefined}
      >
        <nav
          ref={navRef}
          aria-label="Contato rápido"
          className="bg-[#F7F5F2] border-t border-[#E7E1DA] shadow-[0_-2px_8px_rgba(46,37,32,0.08)] px-2 py-1.5 safe-area-pb"
        >
          {/* Uma linha só (ícone ao lado do nome): a barra ocupa menos da tela e não cobre o texto. */}
          <div className="flex items-center justify-around gap-1 max-w-md mx-auto">
            {/* WhatsApp */}
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackWhatsAppClick(`mobile_bar_${source}`)}
              className="mobile-contact-action mobile-contact-action--whatsapp flex items-center justify-center gap-2 flex-1 min-h-11 px-2 rounded-md active:bg-[#E7E1DA] focus-visible:outline-none"
            >
              <span className="w-8 h-8 rounded-full bg-[#147A3F] flex items-center justify-center" aria-hidden="true">
                <MessageCircle className="w-4 h-4 text-white fill-white" />
              </span>
              <span className="text-sm font-medium text-[#4A3A30]">WhatsApp</span>
            </a>

            {/* Doctoralia */}
            <a
              href={doctoraliaUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackDoctoraliaClick(`mobile_bar_${source}`)}
              className="mobile-contact-action mobile-contact-action--schedule flex items-center justify-center gap-2 flex-1 min-h-11 px-2 rounded-md active:bg-[#E7E1DA] focus-visible:outline-none"
            >
              <span className="w-8 h-8 rounded-full bg-[#4A3A30] flex items-center justify-center" aria-hidden="true">
                <Calendar className="w-4 h-4 text-[#F7F5F2]" />
              </span>
              <span className="text-sm font-medium text-[#4A3A30]">Agendar</span>
            </a>

            {/* Ocultar a barra: alvo de 44 px dentro da própria barra, sem cobrir o texto da página */}
            <button
              type="button"
              onClick={() => setManualHide(true)}
              className="flex-none flex items-center justify-center w-11 h-11 rounded-md text-[#8D7B6B] active:bg-[#E7E1DA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8D7B6B] focus-visible:ring-offset-2"
              aria-label="Ocultar barra de contato"
            >
              <ChevronDown className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </nav>
      </div>
    </>
  );
}
