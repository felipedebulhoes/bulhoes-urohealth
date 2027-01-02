import { trackDoctoraliaClick, trackWhatsAppClick } from "@/lib/analytics";
import ConsentMapFrame from "@/components/ConsentMapFrame";
import MobileBottomBar from "@/components/MobileBottomBar";
/*
 * Design: Clinical Precision — Swiss Medical Design
 * Location Pages individuais para SEO local
 */
import { getIndexedDocumentMeta, getPageMetadata } from "@shared/pageMetadata";
import { motion } from "framer-motion";
import {
  MapPin,
  Phone,
  Clock,
  CheckCircle2,
  Calendar,
  Shield,
  Car,
  Star,
  Video,
  CreditCard,
  MessageCircle,
} from "lucide-react";
import { Link } from "wouter";
import { MedicalClinicSchema } from "@/components/SchemaMarkup";
import { getWhatsAppUrl } from "@/lib/tracking";
import PageBreadcrumbs from "@/components/PageBreadcrumbs";
import InternalHeader from "@/components/InternalHeader";
import Footer from "@/components/Footer";

const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.04, duration: 0.24 },
  }),
};

interface LocationData {
  name: string;
  fullName: string;
  address: string;
  city: string;
  postalCode?: string;
  type: "particular";
  typeLabel: string;
  phone: string;
  whatsapp?: string;
  mapUrl: string;
  mapEmbed: string;
  hours: string[];
  services: string[];
  parking: string;
  description: string;
  metaTitle: string;
  metaDescription: string;
  
  payment?: string[];
  accentColor: string;
  bookingUrl?: string;
  bookingLabel?: string;
  photos?: { src: string; alt: string }[];
}

const locations: Record<string, LocationData> = {
  "campinas-day-hospital": {
    name: "Campinas Day Hospital",
    fullName: "Campinas Day Hospital",
    address: "Av. Benjamin Constant, 1991 — Cambuí",
    postalCode: "13025-005",
    city: "Campinas, SP",
    type: "particular",
    typeLabel: "Particular",
    phone: "(11) 98112-4455",
    mapUrl: "https://maps.google.com/?q=Campinas+Day+Hospital",
    mapEmbed: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3675.5!2d-47.06!3d-22.89!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMjLCsDUzJzI0LjAiUyA0N8KwMDMnMzYuMCJX!5e0!3m2!1spt-BR!2sbr!4v1",
    hours: ["Sexta-feira: 18h às 20h"],
    services: ["Consultas", "Cirurgias", "Urodinâmica", "Exames", "Procedimentos ambulatoriais"],
    parking: "Estacionamento próprio e conveniado",
    description: "O Campinas Day Hospital é um centro cirúrgico moderno e completo, equipado com tecnologia de ponta para procedimentos urológicos. Localizado no Cambuí em Campinas, oferece atendimento particular com pagamento via PIX, cartão de crédito ou débito, com estrutura para cirurgias ambulatoriais e internação de curta permanência.",
    metaTitle: getPageMetadata("/local/campinas-day-hospital").title,
    metaDescription: getPageMetadata("/local/campinas-day-hospital").description,
    payment: ["PIX", "Cartão de Crédito", "Cartão de Débito"],
    accentColor: "#2563EB",
  },
  "cult-med-vila-olimpia": {
    name: "CULT Clinic Vila Olímpia",
    fullName: "CULT Clinic Vila Olímpia",
    address: "Rua do Rocio, 199, conjunto 81, 8º andar — Vila Olímpia",
    postalCode: "04552-000",
    city: "São Paulo, SP",
    type: "particular",
    typeLabel: "Particular",
    phone: "(11) 98112-4455",
    mapUrl: "https://maps.google.com/?q=Rua+do+Rocio,+199,+Vila+Ol%C3%ADmpia,+S%C3%A3o+Paulo",
    mapEmbed: "https://www.google.com/maps?q=Rua+do+Rocio,+199,+Vila+Ol%C3%ADmpia,+S%C3%A3o+Paulo&output=embed",
    hours: ["Segunda e quarta: 14h às 20h"],
    services: ["Consultas", "Teleconsulta", "Preenchimento peniano", "Acompanhamento pós-operatório"],
    parking: "Pergunte pelo WhatsApp as opções de estacionamento perto do consultório",
    description: "A CULT Clinic (área médica, a CULT Méd) fica na Rua do Rocio, 199, conjunto 81, na Vila Olímpia, em São Paulo. É onde o Dr. Felipe de Bulhões faz as consultas particulares na capital e procedimentos de consultório, como o preenchimento peniano. Pagamento no local por PIX ou cartão de crédito ou débito.",
    metaTitle: getPageMetadata("/local/cult-med-vila-olimpia").title,
    metaDescription: getPageMetadata("/local/cult-med-vila-olimpia").description,
    payment: ["PIX", "Cartão de Crédito", "Cartão de Débito"],
    accentColor: "#8D7B6B",
    photos: [
      {
        src: "/manus-storage/cult-med-vila-olimpia-recepcao_11-12.webp",
        alt: "Recepção da CULT Clinic, na Vila Olímpia, com arcos e plantas",
      },
      {
        src: "/manus-storage/cult-med-vila-olimpia-sala-procedimento_11-12.webp",
        alt: "Sala de procedimento da CULT Clinic, com maca e janela para a Vila Olímpia",
      },
    ],
  },
  "cemed-sao-luiz-campinas": {
    name: "CEMED - Rede D'Or - São Luiz Campinas",
    fullName: "CEMED - Rede D'Or - Hospital e Maternidade São Luiz Campinas",
    address: "Av. Andrade Neves, 863, 4º andar — Centro",
    postalCode: "13013-161",
    city: "Campinas, SP",
    type: "particular",
    typeLabel: "",
    phone: "(11) 98112-4455",
    mapUrl: "https://www.google.com/maps/place/Hospital+e+Maternidade+S%C3%A3o+Luiz+Campinas/@-22.9023,-47.0633,17z",
    mapEmbed: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3675.3!2d-47.0655!3d-22.9023!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x94c8c8b4a2b4c5d7%3A0x5e4a7e3f1c8b9d2a!2sHospital+e+Maternidade+S%C3%A3o+Luiz+Campinas!5e0!3m2!1spt-BR!2sbr!4v1714000000000",
    hours: ["Sexta-feira: 13h às 17h"],
    services: ["Consultas", "Cirurgias", "Urodinâmica", "Exames", "Procedimentos ambulatoriais"],
    parking: "Estacionamento próprio do hospital",
    description: "O Centro Médico São Luiz Campinas (CEMED) faz parte do Hospital e Maternidade São Luiz Campinas, da Rede D'Or / Atlântica D'Or. Inaugurado em 2023, é um hospital geral de alta complexidade com acreditação internacional JCI. Localizado no Centro de Campinas, oferece infraestrutura hospitalar de alto padrão.",
    metaTitle: getPageMetadata("/local/cemed-sao-luiz-campinas").title,
    metaDescription: getPageMetadata("/local/cemed-sao-luiz-campinas").description,
    
    accentColor: "#1D4ED8",
    bookingUrl: "https://www.rededorsaoluiz.com.br/encontre-um-medico/perfil/felipe-de-bulhoes-ojeda",
    bookingLabel: "Agendar pela Rede D'Or",
  },
};

function LocationPage({ slug }: { slug: string }) {
  const loc = locations[slug];

  if (!loc) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Localização não encontrada.</p>
      </div>
    );
  }

  // SEO meta tags
  if (typeof document !== "undefined") {
    const indexed = getIndexedDocumentMeta(window.location.pathname);
    document.title = indexed?.title ?? loc.metaTitle;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute("content", indexed?.description ?? loc.metaDescription);
  }

  const locSlug = loc.name.toLowerCase().replace(/ /g, "-");
  const telHref = `https://wa.me/55${loc.phone.replace(/\D/g, "")}`;
  // CEMED é convênio: quem marca é a Rede D'Or, não o WhatsApp da clínica.
  const bookingOnly = slug === "cemed-sao-luiz-campinas";
  const bookingHref = `${loc.bookingUrl || "https://www.doctoralia.com.br/perfil/felipe-de-bulhoes"}?utm_source=site&utm_medium=location&utm_campaign=${locSlug}`;

  return (
    <div className="min-h-screen bg-white dark:bg-card">
      <MedicalClinicSchema
        name={loc.fullName}
        description={loc.description}
        address={loc.address}
        city={loc.city}
        postalCode={loc.postalCode}
        phone={loc.phone}
        slug={slug}
        type={loc.type}
        services={loc.services}
        hours={loc.hours}
      />
      {/* Cabeçalho claro, o mesmo das páginas internas */}
      <InternalHeader
        ctaHref={bookingHref}
        onCtaClick={() => trackDoctoraliaClick(`location_header_${locSlug}`)}
        loadingText="Abrindo…"
      />

      {/* Hero */}
      <section className="bg-[#2E2520] text-white pt-12 pb-16 lg:pt-16">
        <div className="container max-w-4xl">
          <PageBreadcrumbs className="mb-7" />
          <motion.div initial={{ y: 8 }} animate={{ y: 0 }} transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}>
            <div className="flex items-center gap-3 mb-4">
              <span aria-hidden="true" className="h-px w-10 bg-[#C9B6A3]" />
              <span className="font-sans text-[12px] font-medium uppercase tracking-[0.26em] text-[#C9B6A3]">
                {loc.typeLabel ? `Atendimento ${loc.typeLabel.toLowerCase()}` : "Local de atendimento"}
              </span>
            </div>
            <h1 className="text-[1.625rem] sm:text-3xl lg:text-4xl font-serif font-normal mb-3">{loc.fullName}</h1>
            <p className="mb-5 text-white/80">
              Consultas de urologia com o Dr. Felipe de Bulhões · CRM-SP 202291 · RQE 146538
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-white/70">
              <a href={loc.mapUrl} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center gap-2 hover:text-white transition-colors">
                <MapPin className="w-4 h-4" /> {loc.address} — {loc.city}
              </a>
              {!bookingOnly && (
                <a href={telHref} target="_blank" rel="noopener noreferrer" onClick={() => trackWhatsAppClick(`location_${locSlug}`)} className="flex min-h-11 items-center gap-2 hover:text-white transition-colors">
                  <Phone className="w-4 h-4" /> WhatsApp {loc.phone}
                </a>
              )}
            </div>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <a
                href={bookingHref}
                onClick={() => trackDoctoraliaClick(`location_hero_${locSlug}`)}
                target="_blank"
                rel="noopener noreferrer"
                className="schedule-cta schedule-cta--primary inline-flex min-h-12 items-center justify-center gap-2 rounded-lg px-6 font-semibold"
              >
                <Calendar className="w-4 h-4" />
                {loc.bookingLabel || "Agendar Consulta"}
              </a>
              {!bookingOnly && (
                <a
                  href={getWhatsAppUrl({ page: `local-${slug}` })}
                  onClick={() => trackWhatsAppClick(`location_hero_${locSlug}`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-white/30 px-6 font-semibold text-white transition-colors hover:bg-white/10"
                >
                  <MessageCircle className="w-4 h-4" />
                  Falar no WhatsApp
                </a>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Conteúdo */}
      <section className="py-16">
        <div className="container max-w-4xl">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Coluna principal */}
            <div className="lg:col-span-2 space-y-8">
              <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={0}>
                <h2 className="text-xl text-[#1C3D5A] dark:text-foreground mb-4">Sobre o Local</h2>
                <p className="text-[#334155] leading-relaxed">{loc.description}</p>
                {slug === "cult-med-vila-olimpia" && (
                  <p className="mt-4 text-[#334155] leading-relaxed">
                    Veja também como é a{" "}
                    <Link href="/urologista-sao-paulo" className="text-[#4A3A30] dark:text-[#C9B6A3] underline underline-offset-4">consulta com urologista em São Paulo</Link>{" "}
                    e como funciona o{" "}
                    <Link href="/preenchimento-peniano-sao-paulo" className="text-[#4A3A30] dark:text-[#C9B6A3] underline underline-offset-4">preenchimento peniano em São Paulo</Link>.
                  </p>
                )}
                {(slug === "campinas-day-hospital" || slug === "cemed-sao-luiz-campinas") && (
                  <p className="mt-4 text-[#334155] leading-relaxed">
                    Veja também como é a{" "}
                    <Link href="/urologista-campinas" className="text-[#4A3A30] dark:text-[#C9B6A3] underline underline-offset-4">consulta com urologista em Campinas</Link>.
                  </p>
                )}
                {loc.photos && loc.photos.length > 0 && (
                  <div className="mt-6 grid gap-3 sm:grid-cols-2">
                    {loc.photos.map((photo) => (
                      <img
                        key={photo.src}
                        src={photo.src}
                        alt={photo.alt}
                        width={1080}
                        height={840}
                        loading="lazy"
                        className="aspect-[4/3] w-full rounded-xl border border-[#2E2520]/10 object-cover"
                      />
                    ))}
                  </div>
                )}
              </motion.div>

              <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={1}>
                <h2 className="text-xl text-[#1C3D5A] dark:text-foreground mb-4">Serviços Disponíveis</h2>
                <div className="grid sm:grid-cols-2 gap-3">
                  {loc.services.map((s, i) => (
                    <div key={i} className="flex items-center gap-3 bg-[#FCFAF7] dark:bg-card rounded-lg p-3 border border-[#E7E1DA] dark:border-border">
                      <CheckCircle2 className="w-4 h-4 text-[#B87333] shrink-0" />
                      <span className="text-sm text-[#334155]">{s}</span>
                    </div>
                  ))}
                </div>
              </motion.div>

              <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={2}>
                <h2 className="text-xl text-[#1C3D5A] dark:text-foreground mb-4">Quem Atende</h2>
                <div className="flex items-start gap-4 rounded-xl border border-[#2E2520]/10 bg-[#F7F5F2] p-5 dark:bg-card">
                  <img
                    src="/manus-storage/instagram_profile_bc867e99_9d4bb2af.webp"
                    alt="Dr. Felipe de Bulhões"
                    width={64}
                    height={64}
                    loading="lazy"
                    className="h-16 w-16 shrink-0 rounded-full border border-[#C9B6A3] object-cover"
                    onError={(event) => { event.currentTarget.style.display = "none"; }}
                  />
                  <div>
                    <p className="font-semibold text-[#2E2520] dark:text-foreground">Dr. Felipe de Bulhões</p>
                    <p className="text-sm text-[#4A3A30] dark:text-foreground/70">
                      Urologista · CRM-SP 202291 · RQE 146538 (Urologia) · RQE 114019 (Cirurgia Geral)
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-[#4A3A30] dark:text-foreground/70">
                      Membro Titular do Colégio Brasileiro de Cirurgiões e da Sociedade Brasileira de Urologia.
                      Na primeira consulta há tempo para ouvir a sua história, examinar e explicar as opções.
                    </p>
                    <div className="mt-1 flex flex-wrap gap-x-5 text-sm font-medium">
                      <Link href="/sobre" className="inline-block py-3 text-[#4A3A30] underline underline-offset-4 hover:text-[#2E2520]">
                        Conheça o médico
                      </Link>
                      <Link href="/primeira-consulta" className="inline-block py-3 text-[#4A3A30] underline underline-offset-4 hover:text-[#2E2520]">
                        Como é a primeira consulta
                      </Link>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Mapa */}
              <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={3}>
                <h2 className="text-xl text-[#1C3D5A] dark:text-foreground mb-4">Como Chegar</h2>
                <div className="rounded-xl overflow-hidden border border-gray-200 dark:border-border h-64">
                  <ConsentMapFrame
                    src={loc.mapEmbed}
                    className="h-full w-full border-0"
                    title={`Mapa ${loc.name}`}
                  />
                </div>
                <a
                  href={loc.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 text-sm text-[#B87333] hover:underline mt-1"
                >
                  <MapPin className="w-4 h-4" /> Abrir no Google Maps
                </a>
              </motion.div>
            </div>

            {/* Sidebar */}
            <div className="space-y-4">
              <div className="bg-[#FCFAF7] dark:bg-card rounded-xl p-5 border border-[#E7E1DA] dark:border-border sticky top-24">
                <h3 className="text-[#1C3D5A] dark:text-foreground mb-4">Informações</h3>

                <div className="space-y-4 mb-6">
                  <div className="flex items-start gap-3">
                    <Clock className="w-5 h-5 text-[#B87333] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-[#1C3D5A] dark:text-foreground mb-1">Horários</p>
                      {loc.hours.map((h, i) => (
                        <p key={i} className="text-xs text-[#64748B]">{h}</p>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Car className="w-5 h-5 text-[#B87333] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-[#1C3D5A] dark:text-foreground mb-1">Estacionamento</p>
                      <p className="text-xs text-[#64748B]">{loc.parking}</p>
                    </div>
                  </div>

                  {loc.typeLabel && (
                    <div className="flex items-start gap-3">
                      <Shield className="w-5 h-5 text-[#B87333] mt-0.5 shrink-0" />
                      <div>
                        <p className="text-sm font-semibold text-[#1C3D5A] dark:text-foreground mb-1">Atendimento</p>
                        <p className="text-xs text-[#64748B]">{loc.typeLabel}</p>
                      </div>
                    </div>
                  )}

                  <div className="flex items-start gap-3">
                    <Phone className="w-5 h-5 text-[#B87333] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-[#1C3D5A] dark:text-foreground mb-1">Contato</p>
                      {!bookingOnly && (
                        <a href={telHref} target="_blank" rel="noopener noreferrer" onClick={() => trackWhatsAppClick(`location_sidebar_${locSlug}`)} className="inline-block py-2 text-sm text-[#4A3A30] underline underline-offset-2">
                          WhatsApp {loc.phone}
                        </a>
                      )}
                      <p className="text-xs text-[#64748B]">{bookingOnly ? "Agendamento pelo site da Rede D'Or." : "Só mensagens, ou agendamento pelo Doctoralia."}</p>
                    </div>
                  </div>

                  {loc.payment && (
                    <div className="flex items-start gap-3">
                      <CreditCard className="w-5 h-5 text-[#B87333] mt-0.5 shrink-0" />
                      <div>
                        <p className="text-sm font-semibold text-[#1C3D5A] dark:text-foreground mb-1">Formas de Pagamento</p>
                        <p className="text-xs text-[#64748B]">{loc.payment.join(", ")}</p>
                      </div>
                    </div>
                  )}
                </div>

                <a
                  href={bookingHref} onClick={() => trackDoctoraliaClick(`location_${locSlug}`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-[#B87333] hover:bg-[#4A3A30] text-white py-3 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2 mb-3"
                >
                  <Calendar className="w-4 h-4" />
                  {loc.bookingLabel || "Agendar Consulta"}
                </a>
                {!bookingOnly && (
                  <a
                    href={getWhatsAppUrl({ page: "local" })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full border border-[#8D7B6B] text-[#4A3A30] dark:text-[#C9B6A3] hover:bg-[#2E2520]/5 py-3 rounded-lg text-sm font-semibold transition-colors flex items-center justify-center gap-2"
                  >
                    <Phone className="w-4 h-4" />
                    WhatsApp {loc.whatsapp ? loc.whatsapp : "(11) 98112-4455"}
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Outros locais */}
      <section className="py-12 bg-[#F7F5F2] dark:bg-card">
        <div className="container max-w-4xl">
          <h3 className="text-lg text-[#1C3D5A] dark:text-foreground mb-4">Outros Locais de Atendimento</h3>
          <div className="grid sm:grid-cols-3 gap-4">
            {Object.entries(locations)
              .filter(([key]) => key !== slug)
              .map(([key, other]) => (
                <Link key={key} href={`/local/${key}`} className="bg-white dark:bg-card rounded-xl p-4 border border-[#E7E1DA] dark:border-border hover:border-[#C9B6A3] transition-colors block">
                  <h4 className="text-[#1C3D5A] dark:text-foreground text-sm mb-1">{other.name}</h4>
                  <p className="text-xs text-[#64748B] mb-2">{other.city}</p>
                  <span className="text-xs font-medium text-[#4A3A30] dark:text-[#C9B6A3]">{other.typeLabel || "Ver detalhes"}</span>
                </Link>
              ))}
            <div className="bg-[#FCFAF7] dark:bg-card rounded-xl p-4 border border-[#E7E1DA] dark:border-border">
              <Video className="w-5 h-5 text-[#4A3A30] dark:text-[#B7C0A1] mb-2" aria-hidden="true" />
              <h4 className="text-[#1C3D5A] dark:text-foreground text-sm mb-1">Teleconsulta</h4>
              <p className="text-xs text-[#64748B]">Atendimento online para todo o Brasil</p>
            </div>
          </div>
        </div>
      </section>
      <Footer />
      <div className="h-16 md:hidden" aria-hidden="true" />
      <MobileBottomBar source={`location_${locSlug}`} />
    </div>
  );
}

export function CampinasDayHospital() {
  return <LocationPage slug="campinas-day-hospital" />;
}

export function CultMedVilaOlimpia() {
  return <LocationPage slug="cult-med-vila-olimpia" />;
}

export function CemedSaoLuizCampinas() {
  return <LocationPage slug="cemed-sao-luiz-campinas" />;
}
