/* CamadasEmRolagem.tsx: corte esquemático que acende uma camada por vez conforme a rolagem.
 * Origem: teste de páginas de 03/12/2026 (ideia do pacote criar-site-motion, sem Lenis nem GSAP).
 * Com movimento reduzido, mostra as 4 camadas e os 4 textos de uma vez, sem efeito fixo.
 */
import { useRef, useState } from "react";
import { useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";

const ETAPAS = [
  {
    titulo: "Pele",
    texto: "A camada de fora. A aplicação entra por dois micropontos na base, com microcânula.",
  },
  {
    titulo: "O espaço do gel",
    texto: "O ácido hialurônico fica entre as fáscias de Dartos e Buck, num plano próprio.",
  },
  {
    titulo: "Fáscia de Buck",
    texto: "Uma barreira natural que separa o gel do que fica embaixo.",
  },
  {
    titulo: "Ereção e sensibilidade",
    texto: "Corpos cavernosos, uretra e nervos ficam abaixo da fáscia, sem contato com o gel.",
  },
] as const;

function Corte({ ativa }: { ativa: number }) {
  const op = (i: number) => (i <= ativa ? 1 : 0.15);
  return (
    <svg
      viewBox="0 0 200 200"
      className="w-full max-w-[300px] h-auto mx-auto"
      role="img"
      aria-label="Corte esquemático em camadas: pele, espaço do gel, fáscia de Buck e, por dentro, corpos cavernosos e uretra."
    >
      <circle cx="100" cy="100" r="92" fill="#3a2d26" stroke="#C9B6A3" strokeWidth="0.6" style={{ opacity: op(0), transition: "opacity .4s" }} />
      <circle cx="100" cy="100" r="80" fill="#D9C58A" fillOpacity="0.35" stroke="#E7E1DA" strokeWidth="0.6" style={{ opacity: op(1), transition: "opacity .4s" }} />
      <circle cx="100" cy="100" r="66" fill="#2E2520" stroke="#C9B6A3" strokeWidth="1.2" style={{ opacity: op(2), transition: "opacity .4s" }} />
      <g style={{ opacity: op(3), transition: "opacity .4s" }}>
        <circle cx="76" cy="92" r="24" fill="#4A3A30" />
        <circle cx="124" cy="92" r="24" fill="#4A3A30" />
        <circle cx="100" cy="138" r="10" fill="#4A3A30" />
      </g>
    </svg>
  );
}

export default function CamadasEmRolagem() {
  const reduz = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [ativa, setAtiva] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    setAtiva(Math.min(ETAPAS.length - 1, Math.max(0, Math.floor(v * ETAPAS.length))));
  });

  if (reduz) {
    return (
      <div className="mb-12 rounded-2xl bg-[#2E2520] text-white p-6 sm:p-8 grid md:grid-cols-2 gap-8 items-center" data-camadas="estatico">
        <Corte ativa={ETAPAS.length - 1} />
        <ol className="space-y-4">
          {ETAPAS.map((e) => (
            <li key={e.titulo}>
              <h3 className="font-serif text-lg text-[#E7E1DA]">{e.titulo}</h3>
              <p className="text-sm text-white/75">{e.texto}</p>
            </li>
          ))}
        </ol>
      </div>
    );
  }

  return (
    <div ref={ref} className="relative mb-12" style={{ height: "260vh" }} data-camadas="rolagem">
      {/* Texto completo para leitor de tela e buscadores; a versão animada fica escondida deles */}
      <ol className="sr-only">
        {ETAPAS.map((e) => (
          <li key={e.titulo}>
            {e.titulo}: {e.texto}
          </li>
        ))}
      </ol>
      <div className="sticky top-16 h-[calc(100vh-4rem)] flex items-center" aria-hidden="true">
        <div className="w-full rounded-2xl bg-[#2E2520] text-white p-6 sm:p-10 grid md:grid-cols-2 gap-6 md:gap-10 items-center">
          <Corte ativa={ativa} />
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#C9B6A3] mb-3">
              Camada {ativa + 1} de {ETAPAS.length}
            </p>
            <h3 className="font-serif text-2xl sm:text-3xl text-[#F7F5F2] mb-3">
              {ETAPAS[ativa].titulo}
            </h3>
            <p className="text-white/80 leading-relaxed">{ETAPAS[ativa].texto}</p>
            <div className="flex gap-1.5 mt-6" aria-hidden="true">
              {ETAPAS.map((e, i) => (
                <span key={e.titulo} className={`h-0.5 w-8 rounded ${i <= ativa ? "bg-[#C9B6A3]" : "bg-white/20"}`} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
