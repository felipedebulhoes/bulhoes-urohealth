/*
 * Perguntas frequentes dos guias educativos (AEO).
 * Texto aprovado pelo Dr. Felipe de Bulhões em 09/12/2026
 * (brand_kit/AEO-PERGUNTAS-E-RESPOSTAS-2026-12-09.md). Mudar só com o OK dele.
 */
import type { GuideFAQItem } from "@/components/GuideFAQ";

interface GuideFAQData {
  items: GuideFAQItem[];
  sources: string;
}

export const GUIDE_FAQS = {
  disfuncaoEretil: {
    items: [
      {
        question: "Disfunção erétil tem tratamento?",
        answer:
          "Na maioria dos casos, sim. As opções vão de mudança de hábitos e comprimidos (sildenafila, tadalafila) a injeção no pênis e, quando nada disso funciona, prótese peniana. A escolha depende da causa, que é investigada na consulta.",
      },
      {
        question: "Disfunção erétil pode ser sinal de problema no coração?",
        answer:
          "Pode. As artérias do pênis são finas e costumam mostrar a doença dos vasos antes do coração. Por isso a avaliação inclui pressão, glicemia, colesterol e, conforme o caso, testosterona.",
      },
      {
        question: "Disfunção erétil só acontece depois dos 40?",
        answer:
          "Fica mais comum com a idade, mas pode aparecer em homens jovens, muitas vezes ligada a ansiedade, remédios ou álcool. Em qualquer idade vale a avaliação.",
      },
      {
        question: "Posso tomar remédio para ereção sem consulta?",
        answer:
          "Não é recomendado. Esses remédios têm contraindicações, como o uso junto de nitratos para o coração, e a causa precisa ser investigada antes.",
      },
    ],
    sources: "EAU Guidelines on Sexual and Reproductive Health 2025; AUA Erectile Dysfunction Guideline.",
  },
  calculosRenais: {
    items: [
      {
        question: "Pedra no rim sai sozinha?",
        answer:
          "Pedras pequenas, de até cerca de 5 mm, costumam sair pela urina, às vezes com ajuda de remédio. Pedras maiores, ou que causam infecção, dor que não passa ou bloqueio do rim, em geral precisam de procedimento.",
      },
      {
        question: "Quando a cólica renal é urgência?",
        answer:
          "Procure o pronto-socorro se houver febre ou calafrios, dor que não melhora com remédio, vômitos que não param, pouca urina ou rim único. Febre com pedra bloqueando o rim é emergência.",
      },
      {
        question: "Qual exame confirma pedra no rim?",
        answer:
          "A tomografia sem contraste é o exame mais preciso. O ultrassom é usado em gestantes, crianças e no acompanhamento.",
      },
      {
        question: "Como evitar novas pedras?",
        answer:
          "Beber água para urinar cerca de 2,5 litros por dia, reduzir sal e excesso de proteína animal e manter o cálcio normal na alimentação. Quem já teve pedras repetidas deve fazer investigação metabólica, com exames de sangue e urina de 24 horas.",
      },
      {
        question: "O que é o cateter duplo J e quanto tempo ele fica?",
        answer:
          "O duplo J é um tubo fino entre o rim e a bexiga que mantém a urina drenando após a cirurgia de pedra. É temporário e nem sempre é necessário. Ele é flexível e fica dentro do ureter. Em ureteroscopia sem complicação, as diretrizes da EAU e da AUA de 2026 permitem dispensar o cateter. Quando ele é usado, o tempo depende do caso e é definido pelo cirurgião. Enquanto está no lugar, pode causar desconforto para urinar, e há remédios que aliviam, como os alfa-bloqueadores. A retirada é feita pela uretra, na data marcada, e o cateter não deve ficar além dela.",
      },
    ],
    sources: "EAU Guidelines on Urolithiasis 2026; AUA Guideline: Surgical Management of Kidney and Ureteral Stones 2026.",
  },
  hipogonadismo: {
    items: [
      {
        question: "Quais são os sintomas de testosterona baixa?",
        answer:
          "Os mais típicos são queda do desejo sexual, piora das ereções, menos ereções pela manhã, cansaço e perda de massa muscular. Os sintomas não bastam: o diagnóstico pede testosterona baixa em duas dosagens feitas pela manhã.",
      },
      {
        question: "Reposição de testosterona é para todo homem depois dos 40?",
        answer:
          "Não. Só é indicada quando há sintomas e a testosterona baixa é confirmada em exame. Usar sem indicação traz riscos e não é recomendado para estética ou desempenho.",
      },
      {
        question: "Reposição de testosterona atrapalha a fertilidade?",
        answer:
          "Sim. A testosterona tomada de fora reduz a produção de espermatozoides e pode zerá-la. Quem quer ter filhos precisa conversar sobre outras opções antes de começar.",
      },
    ],
    sources: "EAU Guidelines on Sexual and Reproductive Health 2025; AUA Testosterone Deficiency Guideline.",
  },
  cancerProstata: {
    items: [
      {
        question: "Quando começar os exames de próstata?",
        answer:
          "A Sociedade Brasileira de Urologia recomenda avaliar a partir dos 50 anos, ou dos 45 para homens negros ou com histórico familiar de câncer de próstata.",
      },
      {
        question: "PSA alto é câncer?",
        answer:
          "Não necessariamente. O PSA (exame de sangue da próstata) também sobe com o aumento benigno da próstata, inflamação, infecção, ejaculação recente ou exercício intenso. Um PSA alterado é repetido e, conforme o caso, segue para ressonância da próstata antes de decidir sobre biópsia.",
      },
      {
        question: "O toque retal ainda é necessário?",
        answer:
          "Ele complementa o PSA e pode mostrar alterações que o exame de sangue não mostra. A decisão de fazer é tomada na consulta.",
      },
    ],
    sources: "Sociedade Brasileira de Urologia; EAU Guidelines on Prostate Cancer 2025.",
  },
  infeccaoUrinaria: {
    items: [
      {
        question: "Infecção urinária no homem é comum?",
        answer:
          "É bem menos comum do que na mulher. Por isso, no homem, vale investigar a causa, como aumento da próstata, pedra ou estreitamento da uretra.",
      },
      {
        question: "Quanto tempo dura o tratamento da infecção urinária no homem?",
        answer:
          "No homem, o antibiótico costuma durar cerca de 7 dias, e mais tempo se houver febre ou suspeita de prostatite (inflamação da próstata). A escolha do remédio segue a cultura de urina.",
      },
      {
        question: "Quais sinais de infecção urinária indicam urgência?",
        answer:
          "Febre, calafrios, dor nas costas, vômitos ou dificuldade para urinar. Nesses casos, procure atendimento no mesmo dia.",
      },
    ],
    sources: "EAU Guidelines on Urological Infections 2025.",
  },
} satisfies Record<string, GuideFAQData>;
