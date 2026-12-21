/*
 * Design: Dr. Felipe de Bulhões — Direção Editorial
 * Avaliações: nota à esquerda, três opiniões públicas em serifa à direita.
 */
import { Star } from "lucide-react";
import { trackDoctoraliaClick } from "@/lib/analytics";

const DOCTORALIA_PROFILE =
  "https://www.doctoralia.com.br/felipe-de-bulhoes-ojeda-2/urologista/campinas";

// Avaliações públicas copiadas do perfil na Doctoralia (conferidas em 13/11/2026).
// Use somente textos que existam lá, com as iniciais exibidas pela plataforma.
const reviews = [
  {
    name: "Cairo Daniel · Opinião verificada",
    date: "Novembro 2026",
    rating: 5,
    text: "Felipe é um ótimo profissional! Gostei muito do atendimento dele.",
  },
  {
    name: "Luiz · Opinião verificada",
    date: "Novembro 2026",
    rating: 5,
    text: "Atendimento e explicação sobre a consulta. Explicação sobre todos os exames solicitados.",
  },
  {
    name: "SA · Consulta verificada",
    date: "Setembro 2026",
    rating: 5,
    text: "Consulta perfeita. Eu falei e ele foi atencioso em buscar uma solução. Também muito respeitoso.",
  },
];

const MONTH_NUMBERS: Record<string, string> = {
  Janeiro: "01",
  Fevereiro: "02",
  Março: "03",
  Abril: "04",
  Maio: "05",
  Junho: "06",
  Julho: "07",
  Agosto: "08",
  Setembro: "09",
  Outubro: "10",
  Novembro: "11",
  Dezembro: "12",
};

/** "Junho 2026" → "2026-06" */
function toIsoMonth(date: string): string {
  const [month, year] = date.split(" ");
  const number = MONTH_NUMBERS[month];
  return number && year ? `${year}-${number}` : date;
}

// Dados estruturados da nota da Doctoralia. Vieram da antiga seção de depoimentos
// (retirada em 21/12/2026); as opiniões marcadas são só as que aparecem neste quadro.
function ReviewSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Physician",
    "@id": "https://felipebulhoes.com/#medico",
    name: "Dr. Felipe de Bulhões Ojeda",
    image:
      "https://d2xsxph8kpxj0f.cloudfront.net/310419663028714945/a5L5opXZE55bTrHskCyAFy/dr-felipe-hero-portrait_a1e2b3c4.webp",
    url: "https://felipebulhoes.com",
    telephone: "+5511981124455",
    address: [
      {
        "@type": "PostalAddress",
        streetAddress: "Rua do Rocio, 199, conjunto 81, 8º andar",
        addressLocality: "São Paulo",
        addressRegion: "SP",
        postalCode: "04552-000",
        addressCountry: "BR",
      },
      {
        "@type": "PostalAddress",
        streetAddress: "Av. Benjamin Constant, 1991",
        addressLocality: "Campinas",
        addressRegion: "SP",
        postalCode: "13025-005",
        addressCountry: "BR",
      },
      {
        "@type": "PostalAddress",
        streetAddress: "Av. Andrade Neves, 863, 4º andar",
        addressLocality: "Campinas",
        addressRegion: "SP",
        postalCode: "13013-161",
        addressCountry: "BR",
      },
    ],
    medicalSpecialty: "Urologic",
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "5.0",
      bestRating: "5",
      worstRating: "1",
      ratingCount: "45",
      reviewCount: "45",
    },
    review: reviews.map((r) => ({
      "@type": "Review",
      author: { "@type": "Person", name: r.name.split(" · ")[0] },
      datePublished: toIsoMonth(r.date),
      reviewBody: r.text,
      reviewRating: {
        "@type": "Rating",
        ratingValue: String(r.rating),
        bestRating: "5",
        worstRating: "1",
      },
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export default function DoctoraliaBadge() {
  return (
    <section id="avaliacoes" className="editorial-section editorial-reviews">
      <ReviewSchema />
      <div className="editorial-wrap editorial-reviews-grid">
        <div className="editorial-reviews-score">
          <p className="editorial-kicker">Reputação</p>
          <h2 className="editorial-display editorial-title">Avaliações na Doctoralia</h2>
          <div className="editorial-score">
            <span className="editorial-score-value">5,0</span>
            <span className="editorial-score-stars" role="img" aria-label="Nota 5 de 5">
              {[0, 1, 2, 3, 4].map((i) => (
                <Star key={i} aria-hidden="true" />
              ))}
            </span>
          </div>
          <p className="editorial-score-note">Mais de 40 opiniões verificadas na Doctoralia</p>
          <a
            href={DOCTORALIA_PROFILE}
            target="_blank"
            rel="noopener noreferrer"
            className="editorial-link"
            onClick={() => trackDoctoraliaClick("doctoralia_badge")}
          >
            Ver perfil completo
          </a>
        </div>

        {/* id="depoimentos": o endereço antigo /depoimentos redireciona para /#depoimentos. */}
        <ul id="depoimentos" className="editorial-quotes">
          {reviews.map((review) => (
            <li key={review.name}>
              <blockquote className="editorial-display">“{review.text}”</blockquote>
              <p className="editorial-quote-by">
                {review.name} · {review.date}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
