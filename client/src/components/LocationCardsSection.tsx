/*
 * Design: Dr. Felipe de Bulhões — Direção Editorial
 * Locais: uma linha por endereço (foto, nome, dados práticos e agendamento),
 * seguida do mapa interativo.
 */
import { Link } from "wouter";
import InteractiveMap from "@/components/InteractiveMap";
import { getWhatsAppUrl } from "@/lib/tracking";
import { trackCtaClick } from "@/lib/analytics";

interface LocationData {
  name: string;
  region: "sao-paulo" | "campinas";
  regionLabel: string;
  typeLabel: string;
  image: string;
  address: string;
  neighborhood: string;
  phone: string;
  whatsapp?: string;
  hours: string;
  highlight: string;
  payment?: string[];
  bookingUrl: string;
  bookingLabel: string;
  mapUrl: string;
  slug: string;
}

const DOCTORALIA_PROFILE =
  "https://www.doctoralia.com.br/perfil/felipe-de-bulhoes";

const locations: LocationData[] = [
  {
    name: "CULT Clinic Vila Olímpia",
    region: "sao-paulo",
    regionLabel: "São Paulo",
    typeLabel: "Particular",
    image: "/manus-storage/cult-med-vila-olimpia-recepcao_11-12.webp",
    address: "Rua do Rocio, 199, conjunto 81, 8º andar",
    neighborhood: "Vila Olímpia, São Paulo - SP",
    phone: "(11) 98112-4455",
    hours: "Segundas e quartas, 14h às 20h",
    highlight: "Consulta e preenchimento peniano no mesmo consultório",
    payment: ["PIX", "Cartão de Crédito", "Cartão de Débito"],
    bookingUrl: DOCTORALIA_PROFILE,
    bookingLabel: "Agendar via Doctoralia",
    mapUrl: "https://maps.google.com/?q=Rua+do+Rocio+199+Vila+Ol%C3%ADmpia+S%C3%A3o+Paulo",
    slug: "cult-med-vila-olimpia",
  },
  {
    name: "CEMED São Luiz Campinas",
    region: "campinas",
    regionLabel: "Campinas",
    typeLabel: "",
    image: "/manus-storage/sao-luiz-campinas-fachada_a326a12f.webp",
    address: "Av. Andrade Neves, 863, 4° andar",
    neighborhood: "Centro, Campinas - SP",
    phone: "(11) 98112-4455",
    hours: "Sextas, 13h às 17h",
    highlight: "Hospital Rede D'Or — Acreditação JCI",
    bookingUrl:
      "https://www.rededorsaoluiz.com.br/encontre-um-medico/perfil/felipe-de-bulhoes-ojeda",
    bookingLabel: "Agendar pela Rede D'Or",
    mapUrl: "https://maps.google.com/?q=Av.+Andrade+Neves+863+Centro+Campinas",
    slug: "cemed-sao-luiz-campinas",
  },
  {
    name: "Campinas Day Hospital",
    region: "campinas",
    regionLabel: "Campinas",
    typeLabel: "Particular",
    image: "/manus-storage/campinas-day-hospital_47df2b14_d5a9cb24.webp",
    address: "Av. Benjamin Constant, 1991",
    neighborhood: "Cambuí, Campinas - SP",
    phone: "(11) 98112-4455",
    hours: "Sextas, 18h às 20h",
    highlight: "Centro Urológico Avançado",
    bookingUrl: DOCTORALIA_PROFILE,
    bookingLabel: "Agendar via Doctoralia",
    mapUrl: "https://maps.google.com/?q=Av.+Benjamin+Constant+1991+Cambuí+Campinas",
    slug: "campinas-day-hospital",
  },
];

const digits = (value: string) => value.replace(/\D/g, "");

export default function LocationCardsSection() {
  return (
    <section id="locais-atendimento" className="editorial-section editorial-places">
      <div className="editorial-wrap">
        <div className="editorial-head">
          <p className="editorial-kicker">Agende sua consulta</p>
          <h2 className="editorial-display editorial-title">Locais de atendimento</h2>
          <p className="editorial-intro">
            Atendimento presencial em três locais, na Vila Olímpia (São Paulo) e em Campinas, além de teleconsulta
            por vídeo. Escolha o mais conveniente e agende diretamente.
          </p>
        </div>

        <ul className="editorial-place-list">
          {locations.map((loc) => (
            <li key={loc.slug} className="editorial-place">
              <div className="editorial-place-photo">
                <img
                  src={loc.image}
                  alt={`${loc.name} — ${loc.neighborhood}`}
                  loading="lazy"
                  decoding="async"
                />
              </div>

              <div className="editorial-place-name">
                <p className="editorial-kicker">
                  {loc.regionLabel}
                  {loc.typeLabel ? ` · ${loc.typeLabel}` : ""}
                </p>
                <h3 className="editorial-display">{loc.name}</h3>
                <p className="editorial-place-highlight">{loc.highlight}</p>
              </div>

              <dl className="editorial-place-facts">
                <div>
                  <dt>Endereço</dt>
                  <dd>
                    {loc.address}
                    <br />
                    {loc.neighborhood}
                  </dd>
                </div>
                <div>
                  <dt>Horário</dt>
                  <dd>{loc.hours}</dd>
                </div>
                <div>
                  <dt>Contato</dt>
                  <dd>
                    {loc.slug === "cemed-sao-luiz-campinas" ? (
                      "Agendamento pelo site da Rede D'Or São Luiz"
                    ) : (
                      <>
                        <a href={`https://wa.me/55${digits(loc.phone)}`} target="_blank" rel="noopener noreferrer">WhatsApp {loc.phone}</a>{" "}
                        ou agendamento pelo Doctoralia
                      </>
                    )}
                  </dd>
                </div>
                {loc.payment && (
                  <div>
                    <dt>Pagamento</dt>
                    <dd>{loc.payment.join(" · ")}</dd>
                  </div>
                )}
              </dl>

              <div className="editorial-place-actions">
                <a
                  href={loc.bookingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="editorial-link"
                  onClick={() => trackCtaClick("agendar_local", loc.slug)}
                >
                  {loc.bookingLabel}
                </a>
                <a
                  href={loc.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="editorial-place-minor"
                >
                  Como chegar
                </a>
                {loc.whatsapp ? (
                  <a
                    href={`https://wa.me/55${digits(loc.whatsapp)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="editorial-place-minor"
                  >
                    WhatsApp {loc.whatsapp}
                  </a>
                ) : (
                  <Link href="/consultorios" className="editorial-place-minor">
                    Mais detalhes
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ul>

        <div className="editorial-place-map">
          <p className="editorial-kicker">Mapa interativo</p>
          <InteractiveMap />
        </div>

        <div className="editorial-place-foot">
          <p>Dúvidas sobre qual unidade escolher?</p>
          <a
            href={getWhatsAppUrl({ page: "consultorios" })}
            target="_blank"
            rel="noopener noreferrer"
            className="editorial-link"
          >
            Fale conosco pelo WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
