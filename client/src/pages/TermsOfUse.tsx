import { Link } from "wouter";
import { usePageMeta } from "@/hooks/usePageMeta";
import PageBreadcrumbs from "@/components/PageBreadcrumbs";

const H2 = "text-2xl text-[#1C3D5A] dark:text-white border-b border-[#C4C4C4] pb-2";

export default function TermsOfUse() {
  usePageMeta({
    title: "Termos de Uso",
    description:
      "Termos de Uso do site e dos canais do Dr. Felipe de Bulhões: conteúdo educativo, agendamento, uso permitido e aplicativo de publicação nas redes.",
    canonical: "https://felipebulhoes.com/termos-de-uso",
  });

  return (
    <div className="min-h-screen bg-white dark:bg-card">
      {/* Header */}
      <div className="bg-[#1C3D5A] py-16">
        <div className="container max-w-4xl mx-auto px-4">
          <PageBreadcrumbs className="mb-5" />
          <Link href="/" className="text-[#C4C4C4] hover:text-white text-sm mb-4 inline-flex items-center gap-1 transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            Voltar ao início
          </Link>
          <h1 className="text-3xl md:text-4xl text-white mt-4" style={{ fontFamily: "'Callingstone', Georgia, serif", fontStyle: "italic" }}>
            Termos de Uso
          </h1>
          <p className="text-[#C4C4C4] mt-3 text-sm">Última atualização: 4 de dezembro de 2026</p>
        </div>
      </div>

      {/* Conteúdo */}
      <div className="container max-w-4xl mx-auto px-4 py-12">
        <div className="prose prose-lg max-w-none text-[#1C3D5A] dark:text-gray-200 space-y-8">
          <section>
            <p className="text-lg leading-relaxed">
              Estes Termos de Uso valem para o site <strong>felipebulhoes.com</strong>, para os perfis oficiais do{" "}
              <strong>Dr. Felipe de Bulhões Ojeda</strong> (CRM-SP 202291, RQE 146538 em Urologia e RQE 114019 em
              Cirurgia Geral) nas redes sociais e para o aplicativo de publicação descrito na seção 8.
            </p>
            <p className="leading-relaxed">
              Ao navegar pelo site ou usar esses canais, você concorda com estes Termos e com a{" "}
              <Link href="/privacidade" className="text-[#B87333] hover:underline font-semibold">
                Política de Privacidade
              </Link>
              . Se não concordar, pedimos que não use o site.
            </p>
          </section>

          <section>
            <h2 className={H2}>1. Conteúdo educativo</h2>
            <p className="leading-relaxed">
              Os textos, vídeos, imagens e guias publicados têm finalidade educativa e informativa, conforme a
              Resolução CFM nº 2.336/2023. Eles não substituem a consulta médica, não fazem diagnóstico e não indicam
              tratamento para um caso específico.
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Cada pessoa precisa de avaliação individual antes de qualquer conduta.</li>
              <li>Nenhum conteúdo garante resultado. Resultados variam de pessoa para pessoa.</li>
              <li>As informações seguem diretrizes da SBU, da AUA e da EAU na data da publicação e podem mudar com novas evidências.</li>
            </ul>
          </section>

          <section>
            <h2 className={H2}>2. Não é canal de urgência</h2>
            <p className="leading-relaxed">
              O site, os formulários, os comentários e as mensagens nas redes sociais não servem para atendimento de
              urgência. Em caso de dor forte, sangramento, febre alta, retenção urinária ou outra situação grave,
              procure um pronto-socorro ou ligue para o SAMU (192).
            </p>
          </section>

          <section>
            <h2 className={H2}>3. Agendamento e canais de contato</h2>
            <p className="leading-relaxed">
              O agendamento pode ser feito por WhatsApp, telefone, Doctoralia ou pelos canais dos hospitais e clínicas
              onde o Dr. Felipe atende. Essas plataformas têm termos e políticas próprios, que também se aplicam quando
              você as usa.
            </p>
            <p className="leading-relaxed">
              Não envie sintomas, exames, fotografias ou outras informações de saúde em comentários públicos,
              formulários de publicidade ou mensagens de agendamento. Quando um dado de saúde for necessário, ele será
              pedido no atendimento, em canal adequado e sob sigilo médico.
            </p>
            <p className="leading-relaxed">
              Valores, horários e formas de pagamento informados nos canais de atendimento podem mudar e só valem
              depois de confirmados pela equipe.
            </p>
          </section>

          <section>
            <h2 className={H2}>4. Uso permitido</h2>
            <p className="leading-relaxed">Ao usar o site e os canais, você se compromete a não:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>usar o conteúdo para fins ilegais ou para enganar outras pessoas;</li>
              <li>tentar acessar áreas restritas, contas ou sistemas sem autorização;</li>
              <li>enviar vírus, programas maliciosos ou volume automatizado de acessos que prejudique o funcionamento do site;</li>
              <li>publicar ofensas, discriminação ou dados pessoais de terceiros nos comentários;</li>
              <li>se passar pelo Dr. Felipe de Bulhões ou pela equipe dele.</li>
            </ul>
            <p className="leading-relaxed">
              Comentários e mensagens que descumpram estas regras podem ser ocultados ou removidos.
            </p>
          </section>

          <section>
            <h2 className={H2}>5. Propriedade intelectual</h2>
            <p className="leading-relaxed">
              Textos, vídeos, fotografias, ilustrações, marca, logotipo e identidade visual pertencem ao Dr. Felipe de
              Bulhões Ojeda ou são usados com licença. Você pode compartilhar os links e citar trechos curtos com a
              fonte. Copiar, alterar, vender ou republicar o conteúdo sem autorização por escrito não é permitido.
            </p>
          </section>

          <section>
            <h2 className={H2}>6. Links e serviços de terceiros</h2>
            <p className="leading-relaxed">
              O site tem links para serviços de terceiros, como Instagram, TikTok, YouTube, WhatsApp, Google e
              Doctoralia. O uso desses serviços segue os termos de cada empresa. Não respondemos pelo conteúdo, pela
              disponibilidade ou pelas práticas de privacidade desses serviços.
            </p>
          </section>

          <section>
            <h2 className={H2}>7. Disponibilidade e responsabilidade</h2>
            <p className="leading-relaxed">
              Trabalhamos para manter o site no ar e as informações corretas, mas o site pode passar por manutenção,
              instabilidade ou atualização sem aviso. Nos limites da lei, não respondemos por decisões tomadas apenas
              com base no conteúdo publicado, sem avaliação médica.
            </p>
          </section>

          <section>
            <h2 className={H2}>8. Aplicativo de publicação nas redes sociais</h2>
            <p className="leading-relaxed">
              O aplicativo <strong>Painel Dr Felipe de Bulhoes</strong> é uma ferramenta interna, usada somente pelo
              Dr. Felipe de Bulhões e pela equipe dele para publicar e acompanhar o próprio conteúdo educativo nas
              contas oficiais dele, como a do TikTok.
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>O aplicativo não é oferecido ao público e não pede login de outras pessoas.</li>
              <li>Ele só acessa as contas do próprio Dr. Felipe, com a autorização dada por ele na plataforma.</li>
              <li>Ele não lê mensagens, não coleta dados de seguidores e não publica nada em contas de terceiros.</li>
              <li>Todo conteúdo publicado segue a Resolução CFM nº 2.336/2023 e as regras da plataforma de destino.</li>
              <li>O uso do aplicativo também segue os Termos de Serviço e as regras para desenvolvedores de cada plataforma.</li>
            </ul>
            <p className="leading-relaxed">
              Os dados tratados pelo aplicativo estão descritos na seção 5.1 da{" "}
              <Link href="/privacidade" className="text-[#B87333] hover:underline font-semibold">
                Política de Privacidade
              </Link>
              .
            </p>
          </section>

          <section>
            <h2 className={H2}>9. Privacidade</h2>
            <p className="leading-relaxed">
              O tratamento de dados pessoais segue a Lei Geral de Proteção de Dados (Lei nº 13.709/2018) e está
              descrito na{" "}
              <Link href="/privacidade" className="text-[#B87333] hover:underline font-semibold">
                Política de Privacidade
              </Link>
              , que faz parte destes Termos.
            </p>
          </section>

          <section>
            <h2 className={H2}>10. Alterações destes Termos</h2>
            <p className="leading-relaxed">
              Estes Termos podem ser atualizados. A data da última atualização fica no topo da página. O uso do site
              depois de uma alteração indica concordância com a nova versão.
            </p>
          </section>

          <section>
            <h2 className={H2}>11. Lei aplicável</h2>
            <p className="leading-relaxed">
              Estes Termos seguem a legislação brasileira, incluindo o Código de Defesa do Consumidor (Lei nº
              8.078/1990) e o Marco Civil da Internet (Lei nº 12.965/2014). Eventuais disputas serão resolvidas no foro
              previsto em lei, assegurado ao consumidor o foro do seu domicílio.
            </p>
          </section>

          <section>
            <h2 className={H2}>12. Contato</h2>
            <div className="bg-gray-50 dark:bg-[#1a3a52] p-6 rounded-lg mt-4 border border-[#C4C4C4]/30">
              <p className="font-semibold text-[#1C3D5A] dark:text-white">Dr. Felipe de Bulhões Ojeda</p>
              <p className="mt-1">CRM-SP 202291 | RQE 146538 / RQE 114019</p>
              <p className="mt-2">
                <strong>E-mail:</strong>{" "}
                <a href="mailto:contato@felipebulhoes.com" className="text-[#B87333] hover:underline">
                  contato@felipebulhoes.com
                </a>
              </p>
              <p className="mt-1">
                <strong>Endereço:</strong> Rua do Rocio, 199, conjunto 81, 8º andar, Vila Olímpia, São Paulo/SP
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
