/*
 * Design: Clinical Precision — Swiss Medical Design
 * WhatsApp: Floating button bottom-right
 * Aceita mensagem personalizada por landing page para identificar origem
 * Inclui origem do tráfego (UTM) na mensagem quando disponível
 */
import { motion, useReducedMotion } from "framer-motion";
import { Loader2, MessageCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { trackWhatsAppClick } from "@/lib/analytics";
import { originViaLine, topicPath, withOriginRef } from "@/lib/tracking";

interface WhatsAppButtonProps {
  /** Mensagem pré-preenchida no WhatsApp. Se não informada, usa mensagem padrão. */
  message?: string;
  /** Identificador da página para tracking (ex: "vasectomia", "andrologia") */
  source?: string;
}

const DEFAULT_MESSAGE = "Olá, gostaria de tirar dúvidas com o Dr. Felipe de Bulhões.";

export default function WhatsAppButton({ message, source }: WhatsAppButtonProps = {}) {
  const [isOpening, setIsOpening] = useState(false);
  const resetTimerRef = useRef<number | null>(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => () => {
    if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);
  }, []);

  const handleClick = () => {
    if (isOpening) return;
    setIsOpening(true);
    trackWhatsAppClick(source || "educational_page");
    
    const fullMessage = withOriginRef(message || DEFAULT_MESSAGE, topicPath(source)) + originViaLine();
    const encodedMessage = encodeURIComponent(fullMessage);
    
    window.open(`https://wa.me/5511981124455?text=${encodedMessage}`, "_blank");
    resetTimerRef.current = window.setTimeout(() => setIsOpening(false), 1400);
  };

  return (
    <motion.button
      onClick={handleClick}
      disabled={isOpening}
      aria-busy={isOpening}
      initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={shouldReduceMotion ? { duration: 0 } : { delay: 0.45, duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
      className="whatsapp-floating-cta hidden md:flex fixed bottom-[calc(1.5rem+var(--cookie-banner-offset,0px))] right-6 z-50 w-14 h-14 bg-[#147A3F] hover:bg-[#116637] rounded-full items-center justify-center shadow-lg shadow-green-900/30 cursor-pointer focus-visible:outline-none"
      aria-label={isOpening ? "Abrindo WhatsApp" : "Contato via WhatsApp"}
    >
      {isOpening ? (
        <Loader2 className="w-6 h-6 text-white motion-safe:animate-spin" aria-hidden="true" />
      ) : (
        <MessageCircle className="w-6 h-6 text-white" aria-hidden="true" />
      )}
    </motion.button>
  );
}
