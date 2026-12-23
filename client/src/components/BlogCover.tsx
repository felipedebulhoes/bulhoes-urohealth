/*
 * Capa de artigo do blog: lista (card), faixa do post (hero) e destaque da home (preview).
 * Sem imagem, ou quando ela falha ao carregar, entra a capa de reserva da marca.
 * O componente preenche a moldura do ponto de uso, que precisa ser `relative`.
 */
import { useEffect, useRef, useState } from "react";

const ISOTIPO_SRC = "/manus-storage/isotipo-fb_b21c0959.svg";

interface BlogCoverProps {
  src?: string;
  /** Texto alternativo da imagem. A capa de reserva não repete o título. */
  title: string;
  category?: string;
  variant: "card" | "hero" | "preview";
  /** Classes da imagem. */
  className?: string;
  loading?: "lazy" | "eager";
}

export default function BlogCover({
  src,
  title,
  category,
  variant,
  className,
  loading = "lazy",
}: BlogCoverProps) {
  // Guarda qual endereço falhou: ao trocar de artigo, a capa nova é tentada de novo.
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  // A página é pré-renderizada: a imagem pode falhar antes de o React assumir,
  // e nesse caso o onError não chega. Confere o estado dela ao montar.
  useEffect(() => {
    const image = imageRef.current;
    if (src && image && image.complete && image.naturalWidth === 0) {
      setFailedSrc(src);
    }
  }, [src]);

  if (src && failedSrc !== src) {
    const imageProps = {
      ref: imageRef,
      decoding: "async" as const,
      src,
      alt: title,
      className,
      onError: () => setFailedSrc(src),
    };

    return (
      <>
        {loading === "eager" ? (
          <img loading="eager" fetchPriority="high" {...imageProps} />
        ) : (
          <img loading="lazy" {...imageProps} />
        )}
        {variant !== "hero" && category ? (
          <div className="absolute top-4 left-4 z-10">
            <span className="bg-[#B87333] text-white text-xs font-semibold px-3 py-1.5 rounded-md">
              {category}
            </span>
          </div>
        ) : null}
      </>
    );
  }

  // Na faixa do post, categoria e título já estão sobrepostos: fica só o isotipo.
  if (variant === "hero") {
    return (
      <div className="absolute inset-0 bg-[#2E2520]" aria-hidden="true">
        <img
          loading="lazy"
          decoding="async"
          src={ISOTIPO_SRC}
          alt=""
          className="absolute right-6 top-24 hidden h-14 w-auto opacity-40 sm:block lg:right-12 lg:top-28 lg:h-16"
        />
      </div>
    );
  }

  // No card e no destaque, o título fica ao lado da capa. Aqui entra só a categoria.
  return (
    <div
      className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[#2E2520] px-6 text-center"
    >
      <img
        loading="lazy"
        decoding="async"
        src={ISOTIPO_SRC}
        alt=""
        className="h-12 w-auto opacity-80"
      />
      {category ? (
        <div className="relative z-10 flex flex-col items-center gap-3">
          <span className="font-sans text-[11px] font-medium uppercase tracking-[0.28em] text-[#C9B6A3]">
            {category}
          </span>
          <span aria-hidden="true" className="block h-px w-10 bg-[#C9B6A3]/60" />
        </div>
      ) : null}
    </div>
  );
}
