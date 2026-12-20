/* StatsCounter.tsx — Números da inicial
 * Caminho 2: fundo Café chapado, números em Trajan 400 com filete champagne,
 * lista com filetes no lugar de cartões e valor final direto, sem contagem animada.
 * Os valores e o texto "1.500+" seguem a decisão do Dr. Felipe de 10/12.
 */

import { Users, Award, Stethoscope, Star, Clock, MapPin } from "lucide-react";

interface Stat {
  icon: typeof Users;
  iconColor: string;
  value: number;
  /** Casas decimais fixas (ex.: nota 5,0). */
  decimals?: number;
  suffix: string;
  label: string;
  description: string;
}

const stats: Stat[] = [
  {
    icon: Users,
    iconColor: "#C9B6A3",
    value: 1500,
    suffix: "+",
    label: "Pacientes Atendidos",
    description: "Consultas e procedimentos realizados",
  },
  {
    icon: Stethoscope,
    iconColor: "#E1B58A",
    value: 1500,
    suffix: "+",
    label: "Procedimentos Cirúrgicos",
    description: "Cirurgias minimamente invasivas",
  },
  {
    icon: Award,
    iconColor: "#D5B18D",
    value: 2,
    suffix: "",
    label: "Títulos de Especialista",
    description: "Urologia e Cirurgia Geral (RQE)",
  },
  {
    icon: Star,
    iconColor: "#D9C58A",
    value: 5.0,
    decimals: 1,
    suffix: "",
    label: "Nota no Doctoralia",
    description: "Avaliação máxima dos pacientes",
  },
  {
    icon: Clock,
    iconColor: "#B7C0A1",
    value: 8,
    suffix: "+",
    label: "Anos de Experiência",
    description: "Em cirurgia e urologia",
  },
  {
    icon: MapPin,
    iconColor: "#AFC1D0",
    value: 3,
    suffix: "",
    label: "Locais de Atendimento",
    description: "Presenciais em Campinas e São Paulo, além da teleconsulta",
  },
];

function formatValue(stat: Stat) {
  const decimals = stat.decimals ?? (stat.value % 1 !== 0 ? 1 : 0);
  return stat.value.toLocaleString("pt-BR", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function StatItem({ stat }: { stat: Stat }) {
  const Icon = stat.icon;

  return (
    <li className="home-stat flex flex-col border-t border-[#C9B6A3]/45 pt-6">
      <div className="mb-4 flex h-7 w-7 items-center justify-center rounded-md bg-[#B87333]/15 shrink-0">
        <Icon className="h-3.5 w-3.5" style={{ color: stat.iconColor }} aria-hidden="true" />
      </div>
      <div className="home-stat-value font-serif font-normal text-white">
        {formatValue(stat)}
        {stat.suffix}
      </div>
      <div className="mt-3 h-px w-8 bg-[#C9B6A3]" aria-hidden="true" />
      <div className="mt-3 text-white text-sm font-medium">{stat.label}</div>
      <div className="mt-1 text-white/70 text-xs leading-relaxed">{stat.description}</div>
    </li>
  );
}

export default function StatsCounter() {
  return (
    <section id="numeros-compromisso" className="brand-stats-section brand-dark-surface py-20 lg:py-24 bg-[#4A3A30]">
      <div className="container">
        <div className="mb-12 max-w-2xl">
          <h2 className="text-3xl md:text-4xl font-serif font-normal text-white mb-4">
            Números que refletem compromisso
          </h2>
          <p className="text-white/70 max-w-xl">
            Cada número representa a confiança depositada pelos nossos pacientes e o compromisso com a excelência em urologia.
          </p>
        </div>

        <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-x-6 gap-y-10">
          {stats.map((stat) => (
            <StatItem key={stat.label} stat={stat} />
          ))}
        </ul>
      </div>
    </section>
  );
}