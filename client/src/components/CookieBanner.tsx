/**
 * Banner de Cookies / LGPD
 * Conformidade com Lei Geral de Proteção de Dados (Lei nº 13.709/2018)
 * Exibe apenas na primeira visita, salva consentimento em localStorage
 */
import { useState, useEffect, useRef } from "react";
import { Cookie } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { CONSENT_STORAGE_KEY, CONSENT_VERSION, readConsent, saveConsent } from "@/lib/consent";

export default function CookieBanner() {
  const [visible, setVisible] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const bannerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(CONSENT_STORAGE_KEY);
      if (!stored) {
        // Mostrar banner após 1.5s para não competir com splash screen
        const timer = setTimeout(() => setVisible(true), 1500);
        return () => clearTimeout(timer);
      }
      const data = JSON.parse(stored) as { version?: string };
      if (data.version !== CONSENT_VERSION) {
        setVisible(true);
        return;
      }
      const preferences = readConsent();
      setAnalytics(preferences.analytics);
      setMarketing(preferences.marketing);
    } catch {
      setVisible(true);
    }
  }, []);

  useEffect(() => {
    const openPreferences = () => {
      const preferences = readConsent();
      setAnalytics(preferences.analytics);
      setMarketing(preferences.marketing);
      setShowDetails(true);
      setVisible(true);
    };

    // Escolha feita em outra aba: fechar, para este aviso não salvar por cima os valores antigos.
    const closeWhenAnsweredElsewhere = (event: StorageEvent) => {
      if (event.key === CONSENT_STORAGE_KEY && event.newValue) setVisible(false);
    };

    window.addEventListener("open_cookie_preferences", openPreferences);
    window.addEventListener("storage", closeWhenAnsweredElsewhere);
    return () => {
      window.removeEventListener("open_cookie_preferences", openPreferences);
      window.removeEventListener("storage", closeWhenAnsweredElsewhere);
    };
  }, []);

  // Publica a altura da faixa para o botão flutuante do WhatsApp subir e não ficar escondido atrás dela.
  useEffect(() => {
    const element = bannerRef.current;
    if (!visible || !element) return;
    const root = document.documentElement;
    const publish = () => root.style.setProperty("--cookie-banner-offset", `${element.offsetHeight}px`);
    publish();
    const observer = new ResizeObserver(publish);
    observer.observe(element);
    return () => {
      observer.disconnect();
      root.style.removeProperty("--cookie-banner-offset");
    };
  }, [visible]);

  const savePreferences = (preferences: { analytics: boolean; marketing: boolean }) => {
    saveConsent(preferences);
    setVisible(false);
  };

  const acceptAll = () => {
    setAnalytics(true);
    setMarketing(true);
    savePreferences({ analytics: true, marketing: true });
  };

  const acceptSelected = () => {
    savePreferences({ analytics, marketing });
  };

  const rejectAll = () => {
    setAnalytics(false);
    setMarketing(false);
    savePreferences({ analytics: false, marketing: false });
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          ref={bannerRef}
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          // No celular fica logo acima da MobileBottomBar (a barra publica a própria altura em
          // --mobile-bottom-bar-offset); sem barra, o valor é 0 e o aviso encosta no rodapé da tela.
          className="fixed left-0 right-0 z-[9998] bottom-[var(--mobile-bottom-bar-offset,0px)] md:bottom-0"
        >
          {/* Faixa baixa em toda a largura: não pode cobrir os botões da primeira tela. */}
          <div className="max-h-[85vh] overflow-y-auto bg-[#F7F5F2] dark:bg-card border-t border-[#E7E1DA] dark:border-border shadow-[0_-2px_8px_rgba(46,37,32,0.08)]">
            {/* Header */}
            <div className="p-3 md:py-2.5 md:px-8 lg:flex lg:items-center lg:gap-8">
              <div className="flex items-start gap-4 lg:flex-1 lg:min-w-0">
                <div className="flex-1 min-w-0">
                  <h3 className="sr-only">
                    Sua privacidade é importante para nós
                  </h3>
                  <p className="text-[13px] text-[#4A3A30] dark:text-muted-foreground leading-snug">
                    Usamos cookies para o site funcionar e, se você permitir, para medir o uso e os anúncios, conforme a LGPD.{" "}
                    <a href="/privacidade" className="text-[#4A3A30] dark:text-foreground underline font-medium">Política de Privacidade</a>.
                  </p>

                  {/* Detalhes expandíveis */}
                  <AnimatePresence>
                    {showDetails && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden mt-4"
                      >
                        <div className="space-y-3 p-4 bg-[#FCFAF7] border border-[#E7E1DA] dark:bg-muted dark:border-border rounded-lg">
                          {/* Essenciais */}
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm font-medium text-[#1C3D5A] dark:text-foreground">
                                <Cookie className="w-4 h-4 inline mr-1.5" />
                                Cookies Essenciais
                              </p>
                              <p className="text-xs text-gray-500 dark:text-muted-foreground mt-0.5">
                                Necessários para o funcionamento do site. Não podem ser desativados.
                              </p>
                            </div>
                            <span className="text-xs font-medium text-[#4A3A30] bg-[#E7E1DA] dark:bg-muted dark:text-foreground px-2 py-1 rounded">
                              Sempre ativo
                            </span>
                          </div>

                          {/* Analytics */}
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm font-medium text-[#1C3D5A] dark:text-foreground">
                                Cookies de Análise
                              </p>
                              <p className="text-xs text-gray-500 dark:text-muted-foreground mt-0.5">
                                Nos ajudam a entender como você usa o site para melhorá-lo.
                              </p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer min-h-11 px-1">
                              <input
                                type="checkbox"
                                checked={analytics}
                                onChange={(e) => setAnalytics(e.target.checked)}
                                className="sr-only peer"
                                aria-label="Permitir cookies de análise"
                              />
                              <div className="relative w-9 h-5 bg-[#E7E1DA] dark:bg-muted peer-focus-visible:ring-2 peer-focus-visible:ring-[#4A3A30] peer-focus-visible:ring-offset-2 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#4A3A30]"></div>
                            </label>
                          </div>

                          {/* Marketing */}
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm font-medium text-[#1C3D5A] dark:text-foreground">
                                Cookies de Marketing
                              </p>
                              <p className="text-xs text-gray-500 dark:text-muted-foreground mt-0.5">
                                Usados para exibir anúncios relevantes e medir campanhas.
                              </p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer min-h-11 px-1">
                              <input
                                type="checkbox"
                                checked={marketing}
                                onChange={(e) => setMarketing(e.target.checked)}
                                className="sr-only peer"
                                aria-label="Permitir cookies de marketing"
                              />
                              <div className="relative w-9 h-5 bg-[#E7E1DA] dark:bg-muted peer-focus-visible:ring-2 peer-focus-visible:ring-[#4A3A30] peer-focus-visible:ring-offset-2 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#4A3A30]"></div>
                            </label>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Actions */}
              {/* Aceitar e Rejeitar com o mesmo peso (LGPD); "Gerenciar" é um link de texto. */}
              <div className="grid grid-cols-[1fr_1fr_auto] items-center gap-2 mt-2 sm:flex sm:flex-row sm:items-center lg:mt-0 lg:shrink-0">
                <Button
                  onClick={acceptAll}
                  className="text-sm font-medium px-3 sm:px-5 h-11 sm:h-9 bg-[#4A3A30] hover:bg-[#2E2520] text-[#F7F5F2] shadow-none"
                >
                  Aceitar Todos
                </Button>
                <Button
                  onClick={rejectAll}
                  className="text-sm font-medium px-3 sm:px-5 h-11 sm:h-9 bg-[#4A3A30] hover:bg-[#2E2520] text-[#F7F5F2] shadow-none"
                >
                  Rejeitar
                </Button>
                <Button
                  onClick={() => setShowDetails(!showDetails)}
                  variant="link"
                  aria-expanded={showDetails}
                  className="text-sm font-medium px-1 sm:px-3 h-11 sm:h-9 text-[#4A3A30] underline underline-offset-4 decoration-[#8D7B6B] hover:text-[#2E2520] dark:text-foreground"
                >
                  <span className="sm:hidden">{showDetails ? "Ocultar" : "Gerenciar"}</span>
                  <span className="hidden sm:inline">{showDetails ? "Ocultar Detalhes" : "Gerenciar Preferências"}</span>
                </Button>
                {showDetails && (
                  <Button
                    onClick={acceptSelected}
                    variant="outline"
                    className="col-span-3 text-sm font-medium px-5 h-11 sm:h-9 bg-transparent border-[#4A3A30]/35 text-[#2E2520] hover:bg-[#E7E1DA] dark:text-foreground dark:border-border"
                  >
                    Salvar Preferências
                  </Button>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
