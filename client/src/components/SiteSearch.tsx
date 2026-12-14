/**
 * Busca interna do site. Um único diálogo, montado no App, que abre pelo botão
 * de lupa dos cabeçalhos (evento "abrir-busca-site") ou pelas teclas Ctrl+K e "/".
 *
 * O que fica registrado: só as palavras da lista fechada (shared/searchVocabulary.ts),
 * a intenção (preço, agendar, local...), o código do assunto achado e o da página onde
 * a busca começou. Texto livre nunca sai do navegador: o que não está na lista vira só
 * uma contagem. A página escolhida fica guardada nesta aba para o WhatsApp levar o
 * código certo depois.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "wouter";
import { FileText, MessageCircle, Search } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { getWhatsAppUrl, rememberSearchedPage } from "@/lib/tracking";
import { trackEvent, trackWhatsAppClick } from "@/lib/analytics";
import { searchSite } from "@shared/siteSearch";
import { hasClinicalTerm, searchSignal } from "@shared/searchVocabulary";
import { topicForPath, withTopicRef } from "@shared/topicCodes";

const OPEN_EVENT = "abrir-busca-site";

export function openSiteSearch() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

type SearchAction = "busca" | "abriu" | "whatsapp";

function logSearch(query: string, topCode: string | undefined, acao: SearchAction = "busca") {
  const { termos, outros, intencao } = searchSignal(query);
  const body = JSON.stringify({
    acao,
    tema: topCode ?? "AR-00",
    origem: topicForPath(window.location.pathname).code,
    resultados: topCode ? "sim" : "nao",
    termos,
    outros,
    intencao,
  });
  // No corpo, e não no endereço: o log de acesso do servidor (que guarda o IP) não vê as palavras.
  fetch("/registro/busca", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    keepalive: true,
  }).catch(() => undefined);
  // GA4 (só com consentimento): evento "search" padrão, com as mesmas palavras da lista.
  if (acao === "busca") {
    trackEvent("search", {
      search_term: termos.length ? termos.join(" ") : "(fora da lista)",
      tema: topCode ?? "sem_resultado",
      intencao,
    });
  } else {
    trackEvent(acao === "abriu" ? "site_search_open" : "site_search_whatsapp", {
      tema: topCode ?? "sem_resultado",
      intencao,
    });
  }
}

export function SiteSearchButton({ className = "" }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={openSiteSearch}
      aria-label="Buscar no site"
      className={`inline-flex h-11 w-11 items-center justify-center rounded-md text-[#1C3D5A] dark:text-foreground hover:bg-[#1C3D5A]/5 transition-colors ${className}`}
    >
      <Search className="w-5 h-5" />
    </button>
  );
}

export default function SiteSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [, navigate] = useLocation();
  const loggedQuery = useRef<string>("");

  useEffect(() => {
    const onOpen = () => setOpen(true);
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);
      if ((e.key === "k" && (e.ctrlKey || e.metaKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener(OPEN_EVENT, onOpen);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener(OPEN_EVENT, onOpen);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const results = useMemo(() => searchSite(query), [query]);
  // Assunto da busca: o primeiro resultado com assunto próprio ("quanto custa vasectomia" é AR-04, não a página de valores).
  // Só troca a página geral por outra quando a busca cita um assunto clínico ("preço" fica em /consulta).
  const topicResult = useMemo(
    () => (hasClinicalTerm(query) ? results.find((r) => r.code !== "AR-00") : undefined) ?? results[0],
    [query, results]
  );

  // Registra uma vez por busca, quando a pessoa para de digitar.
  useEffect(() => {
    const q = query.trim();
    if (q.length < 3 || q === loggedQuery.current) return;
    const timer = window.setTimeout(() => {
      loggedQuery.current = q;
      logSearch(q, topicResult?.code);
    }, 1200);
    return () => window.clearTimeout(timer);
  }, [query, topicResult]);

  const close = (value: boolean) => {
    setOpen(value);
    if (!value) {
      setQuery("");
      loggedQuery.current = "";
    }
  };

  // Quem clica antes de parar de digitar também conta como uma busca.
  const flushSearch = () => {
    const q = query.trim();
    if (q.length >= 3 && q !== loggedQuery.current) {
      loggedQuery.current = q;
      logSearch(q, topicResult?.code);
    }
  };

  const goTo = (path: string) => {
    flushSearch();
    logSearch(query, topicForPath(path).code, "abriu");
    // Quem buscou "quanto custa vasectomia" e abriu a página de valores segue com o código da vasectomia.
    const general = topicForPath(path).code === "AR-00";
    rememberSearchedPage(general && topicResult ? topicResult.path : path);
    close(false);
    navigate(path);
    window.scrollTo({ top: 0 });
  };

  const topPath = topicResult?.path ?? "";
  const searchMessage = "Olá! Procurei no site e gostaria de agendar uma consulta com o Dr. Felipe de Bulhões.";
  // O assunto buscado vence a página aberta: quem busca vasectomia estando em varicocele quer vasectomia.
  const whatsappUrl = getWhatsAppUrl({
    page: topPath || "busca",
    customMessage: topPath ? withTopicRef(searchMessage, topPath) : searchMessage,
  });

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="overflow-hidden p-0 sm:max-w-xl top-[12%] translate-y-0">
        <DialogTitle className="sr-only">Buscar no site</DialogTitle>
        <DialogDescription className="sr-only">
          Digite um assunto, por exemplo: vasectomia, pedra no rim, próstata
        </DialogDescription>
        <Command shouldFilter={false} className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:text-muted-foreground [&_[cmdk-item]]:px-2 [&_[cmdk-item]]:py-3 [&_[cmdk-item][data-selected=true]]:bg-[#B87333]/10 [&_[cmdk-item][data-selected=true]]:text-inherit">
      <CommandInput
        value={query}
        onValueChange={setQuery}
        placeholder="O que você procura? Ex.: vasectomia, pedra no rim, próstata"
      />
      <CommandList className="max-h-[60vh]">
        {/* Mensagem própria: o CommandEmpty do cmdk não aparece porque o item do WhatsApp conta como resultado. */}
        {query.trim().length >= 2 && results.length === 0 && (
          <div className="py-6 text-center" role="status">
            <p className="text-sm text-muted-foreground">Não achamos uma página sobre isso.</p>
            <p className="text-sm text-muted-foreground mt-1">Fale com a equipe pelo WhatsApp que a gente orienta.</p>
          </div>
        )}
        {results.length > 0 && (
          <CommandGroup heading="Páginas">
            {results.map((r) => (
              <CommandItem key={r.path} value={r.path} onSelect={() => goTo(r.path)} className="items-start">
                <span className="mt-0.5 w-7 h-7 rounded-md bg-[#B87333]/15 flex items-center justify-center shrink-0">
                  <FileText className="w-3.5 h-3.5" style={{ color: "#AFC1D0" }} />
                </span>
                <div className="min-w-0">
                  <p className="font-medium text-[#1C3D5A] dark:text-foreground leading-snug">{r.title}</p>
                  <p className="text-xs text-muted-foreground line-clamp-2">{r.description}</p>
                </div>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
        {query.trim().length >= 2 && (
          <CommandGroup heading="Atendimento">
            <CommandItem
              value="whatsapp"
              onSelect={() => {
                if (topPath) rememberSearchedPage(topPath);
                flushSearch();
                logSearch(query, topicResult?.code, "whatsapp");
                trackWhatsAppClick("site_search");
                window.open(whatsappUrl, "_blank", "noopener,noreferrer");
                close(false);
              }}
            >
              <span className="w-7 h-7 rounded-md bg-[#B87333]/15 flex items-center justify-center shrink-0">
                <MessageCircle className="w-3.5 h-3.5" style={{ color: "#D9C58A" }} />
              </span>
              <span>Falar com a equipe pelo WhatsApp</span>
            </CommandItem>
          </CommandGroup>
        )}
      </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
