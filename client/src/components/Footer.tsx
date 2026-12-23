/*
 * Design: Clinical Precision — Swiss Medical Design
 * Footer: Clean, minimal with essential info — active locations + teleconsulta
 */
import { Instagram, ExternalLink, MapPin, Phone, Mail, Monitor } from "lucide-react";
import { Link } from "wouter";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#0F2A3F] text-white/60 py-12 lg:py-16">
      <div className="container">
        {/* Logo ampliado */}
        <div className="mb-10">
          <img loading="lazy"
            src="/brand/logo-site-fundo-escuro.png"
            alt="Dr. Felipe de Bulhões - Urologista"
            className="h-16 lg:h-20 w-auto"
          />
          <p className="text-sm text-white/40 font-sans leading-relaxed max-w-md mt-4">
            Urologista e Cirurgião Geral. CRM-SP 202291. Membro Titular do Colégio
            Brasileiro de Cirurgiões (TCBC).
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8 mb-10">
          {/* Campinas Day Hospital */}
          <div>
            <h3 className="text-sm font-semibold text-white font-sans mb-3"><Link href="/local/campinas-day-hospital" className="hover:text-[#C9B6A3] transition-colors">Campinas Day Hospital</Link></h3>
            <span className="inline-block font-sans text-xs font-medium uppercase tracking-[0.2em] text-[#C9B6A3] border border-[#C9B6A3]/40 px-2 py-0.5 rounded mb-3">
              Particular
            </span>

            <div className="space-y-3">
              <div className="flex items-start gap-2.5">
                <div className="w-7 h-7 rounded-md bg-[#B87333]/15 flex items-center justify-center shrink-0 mt-0.5">
                  <MapPin className="w-3.5 h-3.5" style={{ color: "#AFC1D0" }} />
                </div>
                <span className="text-xs font-sans text-white/70 leading-relaxed">
                  Av. Benjamin Constant, 1991<br />
                  Cambuí, Campinas - SP
                </span>
              </div>
            </div>
          </div>

          {/* CULT Clinic Vila Olímpia */}
          <div>
            <h3 className="text-sm font-semibold text-white font-sans mb-3"><Link href="/local/cult-med-vila-olimpia" className="hover:text-[#C9B6A3] transition-colors">CULT Clinic Vila Olímpia</Link></h3>
            <span className="inline-block font-sans text-xs font-medium uppercase tracking-[0.2em] text-[#C9B6A3] border border-[#C9B6A3]/40 px-2 py-0.5 rounded mb-3">
              Particular
            </span>
            <div className="space-y-3">
              <div className="flex items-start gap-2.5">
                <div className="w-7 h-7 rounded-md bg-[#B87333]/15 flex items-center justify-center shrink-0 mt-0.5">
                  <MapPin className="w-3.5 h-3.5" style={{ color: "#AFC1D0" }} />
                </div>
                <span className="text-xs font-sans text-white/70 leading-relaxed">
                  Rua do Rocio, 199, conjunto 81, 8º andar<br />
                  Vila Olímpia, São Paulo - SP
                </span>
              </div>
            </div>
          </div>

          {/* CEMED - Rede D'Or - São Luiz Campinas */}
          <div>
            <h3 className="text-sm font-semibold text-white font-sans mb-3"><Link href="/local/cemed-sao-luiz-campinas" className="hover:text-[#C9B6A3] transition-colors">São Luiz Campinas</Link></h3>

            <div className="space-y-3">
              <div className="flex items-start gap-2.5">
                <div className="w-7 h-7 rounded-md bg-[#B87333]/15 flex items-center justify-center shrink-0 mt-0.5">
                  <MapPin className="w-3.5 h-3.5" style={{ color: "#AFC1D0" }} />
                </div>
                <span className="text-xs font-sans text-white/70 leading-relaxed">
                  Av. Andrade Neves, 863<br />
                  Centro, Campinas - SP
                </span>
              </div>
            </div>
          </div>

          {/* Links & Teleconsulta */}
          <div>
            <h3 className="text-sm font-semibold text-white font-sans mb-3">Links</h3>
            <div className="space-y-3">
              <a
                href="https://www.instagram.com/drfelipebulhoes/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 text-white/70 hover:text-white transition-colors group"
              >
                <div className="w-7 h-7 rounded-md bg-[#B87333]/15 group-hover:bg-[#B87333]/25 flex items-center justify-center shrink-0 transition-colors">
                  <Instagram className="w-3.5 h-3.5" style={{ color: "#D8A5A5" }} />
                </div>
                <span className="text-xs font-sans">@drfelipebulhoes</span>
              </a>
              <a
                href="https://wa.me/5511981124455"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 text-white/70 hover:text-white transition-colors group"
              >
                <div className="w-7 h-7 rounded-md bg-[#25D366]/15 group-hover:bg-[#25D366]/25 flex items-center justify-center shrink-0 transition-colors">
                  <Phone className="w-3.5 h-3.5 text-[#25D366]" />
                </div>
                <span className="text-xs font-sans">WhatsApp (11) 98112-4455 · só mensagens</span>
              </a>
              <a
                href="https://www.doctoralia.com.br/perfil/felipe-de-bulhoes?utm_source=site&utm_medium=footer&utm_campaign=footer"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 text-white/70 hover:text-white transition-colors group"
              >
                <div className="w-7 h-7 rounded-md bg-[#B87333]/15 group-hover:bg-[#B87333]/25 flex items-center justify-center shrink-0 transition-colors">
                  <ExternalLink className="w-3.5 h-3.5" style={{ color: "#AFC1D0" }} />
                </div>
                <span className="text-xs font-sans">Doctoralia</span>
              </a>
              <div className="flex items-center gap-2.5 text-white/70">
                <div className="w-7 h-7 rounded-md bg-[#B87333]/15 flex items-center justify-center shrink-0">
                  <Monitor className="w-3.5 h-3.5" style={{ color: "#B7C0A1" }} />
                </div>
                <span className="text-xs font-sans">Teleconsulta disponível</span>
              </div>
              <a
                href="mailto:contato@felipebulhoes.com"
                className="flex items-center gap-2.5 text-white/70 hover:text-white transition-colors group"
              >
                <div className="w-7 h-7 rounded-md bg-[#B87333]/15 group-hover:bg-[#B87333]/25 flex items-center justify-center shrink-0 transition-colors">
                  <Mail className="w-3.5 h-3.5" style={{ color: "#E1B58A" }} />
                </div>
                <span className="text-xs font-sans break-all">contato@felipebulhoes.com</span>
              </a>
            </div>
          </div>
        </div>

        {/* Navegação de Procedimentos e Especialidades (SEO Internal Linking) */}
        <div className="pt-8 pb-8 border-t border-white/8">
          <p className="text-xs font-semibold uppercase tracking-wider text-white/45 mb-3">
            Procedimentos e Áreas de Atuação em Destaque
          </p>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-sans text-white/65">
            <Link href="/urologista-sao-paulo" className="hover:text-white transition-colors">
              Urologista em São Paulo
            </Link>
            <Link href="/urologista-campinas" className="hover:text-white transition-colors">
              Urologista em Campinas
            </Link>
            <Link href="/disfuncao-eretil-campinas" className="hover:text-white transition-colors">
              Disfunção Erétil em Campinas
            </Link>
            <Link href="/preenchimento-peniano" className="hover:text-white transition-colors">
              Preenchimento Peniano com Ácido Hialurônico
            </Link>
            <Link href="/preenchimento-peniano-sao-paulo" className="hover:text-white transition-colors">
              Preenchimento Peniano em São Paulo
            </Link>
            <Link href="/estetica-intima-masculina" className="hover:text-white transition-colors">
              Estética Íntima Masculina
            </Link>
            <Link href="/andrologia-performance-masculina" className="hover:text-white transition-colors">
              Andrologia e Saúde Hormonal
            </Link>
            <Link href="/vasectomia-sem-bisturi" className="hover:text-white transition-colors">
              Vasectomia Sem Bisturi
            </Link>
            <Link href="/saude-da-prostata" className="hover:text-white transition-colors">
              Saúde da Próstata e HPB
            </Link>
            <Link href="/cirurgia-robotica-urologia" className="hover:text-white transition-colors">
              Cirurgia Robótica em Urologia
            </Link>
            <Link href="/litotripsia-calculo-renal" className="hover:text-white transition-colors">
              Cálculos Renais e Litotripsia a Laser
            </Link>
            <Link href="/avaliacao-urodinamica" className="hover:text-white transition-colors">
              Exame de Urodinâmica e Incontinência
            </Link>
            <Link href="/uro-oncologia" className="hover:text-white transition-colors">
              Uro-Oncologia
            </Link>
            <Link href="/educativo/engrossamento-peniano" className="hover:text-white transition-colors">
              Guia Educativo: Engrossamento Peniano
            </Link>
            <Link href="/consultorios" className="hover:text-white transition-colors">
              Consultórios em São Paulo e Campinas
            </Link>
          </div>
          <p className="text-xs font-semibold uppercase tracking-wider text-white/45 mt-6 mb-3">
            Guias
          </p>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-sans text-white/65">
            <Link href="/guia-glp1" className="hover:text-white transition-colors">
              Canetas emagrecedoras (GLP-1)
            </Link>
            <Link href="/educativo/cancer-prostata" className="hover:text-white transition-colors">
              Câncer de próstata
            </Link>
            <Link href="/educativo/cancer-bexiga" className="hover:text-white transition-colors">
              Câncer de bexiga
            </Link>
            <Link href="/educativo/hipogonadismo" className="hover:text-white transition-colors">
              Hipogonadismo e testosterona
            </Link>
            <Link href="/educativo/incontinencia-urinaria" className="hover:text-white transition-colors">
              Incontinência urinária
            </Link>
            <Link href="/educativo/sindrome-metabolica" className="hover:text-white transition-colors">
              Síndrome metabólica
            </Link>
            <Link href="/blog" className="hover:text-white transition-colors">
              Blog
            </Link>
          </div>
        </div>

        {/* Assinatura clínica */}
        <div className="pt-8 pb-8 border-t border-[#C9B6A3]/40">
          <p className="text-[13px] font-sans font-medium tracking-[0.04em] text-[#F7F5F2]/75">
            Dr. Felipe de Bulhões · Médico · CRM-SP 202291 · RQE 146538 · RQE 114019
          </p>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 border-t border-white/8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-xs text-white/30 font-sans">
              &copy; {currentYear} Dr. Felipe de Bulhões Ojeda. Todos os direitos reservados.
            </p>
            <p className="text-xs text-white/30 font-sans flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
              <Link href="/privacidade" className="hover:text-white transition-colors">Política de Privacidade</Link>
              <Link href="/termos-de-uso" className="hover:text-white transition-colors">Termos de Uso</Link>
            </p>
            <p className="text-xs text-white/30 font-sans">
              CRM-SP 202291 | RQE 146538 / RQE 114019 | TCBC
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
