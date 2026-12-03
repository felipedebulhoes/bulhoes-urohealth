/**
 * Resumo no topo das páginas de procedimento, no HTML pré-renderizado, para
 * buscadores e assistentes de IA citarem a página.
 *
 * Com `question`, vira uma "cápsula de resposta": um H2 em forma de pergunta
 * (a mesma que o paciente digita no Google) e, logo abaixo, `lead`, a resposta
 * direta em 120 a 150 caracteres, sem link. `text` é o resumo mais longo,
 * opcional, que vem depois.
 */
interface AnswerSummaryProps {
  text?: string;
  question?: string;
  lead?: string;
  tone?: "dark" | "light";
  className?: string;
}

export default function AnswerSummary({
  text,
  question,
  lead,
  tone = "dark",
  className = "",
}: AnswerSummaryProps) {
  const isDark = tone === "dark";
  const isCapsule = Boolean(question && lead);
  if (!isCapsule && !text) return null;

  const bodyClass = `text-sm sm:text-[15px] leading-relaxed ${isDark ? "text-white/85" : "text-gray-700"}`;

  return (
    <aside
      aria-label="Resumo da página"
      data-answer-summary
      className={`rounded-xl border px-4 py-3.5 max-w-2xl ${
        isDark ? "border-[#C9B6A3]/30 bg-[#2E2520]/55" : "border-[#C9B6A3]/40 bg-[#F8FAFB]"
      } ${className}`}
    >
      {isCapsule ? (
        <>
          <h2
            data-answer-question
            className={`text-base sm:text-lg font-semibold leading-snug mb-1.5 ${
              isDark ? "text-[#E8DCCF]" : "text-[#1C3D5A]"
            }`}
          >
            {question}
          </h2>
          <p data-answer-lead className={`${bodyClass} font-medium ${isDark ? "text-white" : "text-gray-900"}`}>
            {lead}
          </p>
          {text && <p className={`${bodyClass} mt-2 opacity-90`}>{text}</p>}
        </>
      ) : (
        <>
          <p
            className={`text-[11px] font-semibold uppercase tracking-wider mb-1.5 ${
              isDark ? "text-[#C9B6A3]" : "text-[#8B5A2B]"
            }`}
          >
            Em resumo
          </p>
          <p className={bodyClass}>{text}</p>
        </>
      )}
    </aside>
  );
}
