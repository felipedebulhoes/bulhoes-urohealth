/*
 * Perguntas frequentes no fim dos guias educativos (AEO).
 * As respostas usam <details>, então o texto fica no HTML pré-renderizado
 * mesmo fechado: o Google e as IAs leem a resposta sem precisar clicar.
 */
import { ChevronDown } from "lucide-react";
import { FAQSchema } from "@/components/SchemaMarkup";

export interface GuideFAQItem {
  question: string;
  answer: string;
}

interface GuideFAQProps {
  items: GuideFAQItem[];
  sources: string;
}

export default function GuideFAQ({ items, sources }: GuideFAQProps) {
  return (
    <section id="perguntas-frequentes" className="py-16 bg-[#F7F5F2] dark:bg-card">
      <FAQSchema questions={items} />
      <div className="max-w-3xl mx-auto px-4">
        <h2 className="text-2xl lg:text-3xl text-[#2E2520] dark:text-foreground mb-8 text-center font-serif">
          Perguntas frequentes
        </h2>
        <div className="space-y-3">
          {items.map((item) => (
            <details
              key={item.question}
              className="group rounded-xl border border-[#8D7B6B]/25 bg-white dark:bg-background"
            >
              <summary className="flex min-h-11 cursor-pointer list-none items-start justify-between gap-4 p-5 font-semibold text-[#2E2520] dark:text-foreground [&::-webkit-details-marker]:hidden">
                <h3 className="text-base">{item.question}</h3>
                <ChevronDown
                  aria-hidden="true"
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#8D7B6B] transition-transform group-open:rotate-180"
                />
              </summary>
              <p className="px-5 pb-5 leading-relaxed text-[#4A3A30] dark:text-muted-foreground">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
        <p className="mt-6 text-xs text-[#8D7B6B] dark:text-muted-foreground">Fontes: {sources}</p>
      </div>
    </section>
  );
}
