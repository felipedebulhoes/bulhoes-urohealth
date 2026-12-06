# DESIGN-DR-FELIPE.md

Guia de design para o site felipebulhoes.com, as páginas publicadas (Central, Painel de Tráfego, Precificador, landing pages) e qualquer interface feita com IA para o Dr. Felipe de Bulhões.

- Fonte oficial: `brand_kit/MANUAL-DE-IDENTIDADE-VISUAL-DR-FELIPE-BULHOES.md`. Se este arquivo e o manual discordarem, vale o manual.
- Tokens prontos: `client/public/brand/brand-tokens.css` e `brand-tokens.json`.
- Montado em 06/12/2026 no formato de 9 seções dos arquivos DESIGN.md.

O que é ponto de partida e o que é fixo segue a seção 0 do manual:
- Cor, fonte, layout e acabamento podem ser explorados e levados à aprovação dele.
- São fixos: o nome sempre "Dr. Felipe de Bulhões", as exigências do CFM, nenhuma promessa de resultado e a privacidade dos pacientes.

---

## 1. Tema e atmosfera

Consultório particular premium. A página deve parecer papelaria nobre e sala de espera bem iluminada, não aplicativo de tecnologia. Os seis pilares da marca, que a interface deve transmitir, são:
- Ciência
- Saúde
- Discrição
- Resultados
- Masculinidade
- Longevidade

O tom é sóbrio, quente e espaçoso, com poucos elementos por tela. A sofisticação vem do espaço e da tipografia, não de efeitos.

## 2. Paleta

| Papel | Nome | Hex | Uso |
|---|---|---|---|
| Base escura | Marrom Profundo | `#2E2520` | Fundo de seções nobres, rodapé, texto principal sobre claro |
| Apoio escuro | Café | `#4A3A30` | Fundos secundários, cartões sobre escuro |
| Neutro | Taupe | `#8D7B6B` | Divisores, marcas d'água. Texto taupe sobre marrom: `#A08E7E` |
| Acento | Bege Bronze / Champagne | `#C9B6A3` | Palavra-chave, ícones, botões, filetes, monograma |
| Linha | Cinza Claro | `#E7E1DA` | Bordas finas, caixas de leitura |
| Base clara | Off White | `#F7F5F2` | Fundo das páginas de leitura, texto sobre escuro |

**Regra 60-30-10:**
- 60% base: Marrom Profundo ou Off White.
- 30% estrutura: Café, Taupe e Cinza Claro.
- 10% acento: Bege Bronze.

**Contraste mínimo (WCAG AA):**
- 4,5:1 para texto corrido; 3:1 para título grande.
- Bege `#C9B6A3` sobre Off White não passa para texto. Nesse caso, use o Bege só em filete ou ícone grande, ou troque por Taupe escuro.

**Herança da paleta antiga:** o código ainda tem classes com o azul antigo (`#1C3D5A`, `#0F2A3F`). Hoje o `index.css` as converte para o marrom dentro de `.brand-site`. Código novo usa direto as cores marrons acima e não cria classe nova em azul.

**Paleta mineral dos ícones:** são os 8 tons da seção 3.3 do `AGENTS.md`, usados só nos ícones informativos dentro do container padrão.

**Nunca:**
- preto puro chapado;
- amarelo ou dourado brilhante;
- neon;
- gradiente roxo ou azul de tecnologia.

## 3. Tipografia

| Papel | Fonte | Detalhes |
|---|---|---|
| Títulos e cabeçalhos | **Trajan Pro 3** (Adobe Fonts, kit `mjm5ecu`, `font-family: "trajan-pro-3"`) | Caixa alta, tamanho contido, Regular ou Semi-Bold, espaçamento entre letras 0.18em a 0.28em. Cinzel só se a Trajan não carregar. |
| Texto, subtítulos, interface | **Montserrat** | Light 300 em subtítulos e identificação médica; Regular 400 no texto; Semi-Bold 600 em ênfase. Subtítulo em caixa alta com espaçamento 0.30em a 0.38em. Entrelinha do texto 1.5 a 1.6. |
| Logotipo | **Callingstone** | Somente no nome "Dr. Felipe de Bulhões" do logotipo. Entrelinha 1.3 a 1.4 por causa do til e da cedilha. Nunca em título, botão ou texto. |

**Divergências no site hoje (06/12/2026):**
- `index.css` ainda usa **Cormorant Garamond** em itálico em alguns blocos editoriais (locais de atendimento, citações). Não está no manual.
- Trocar ou manter é decisão dele. Até lá, não espalhar a fonte para blocos novos.

**Títulos pequenos e espaçados, nunca gigantes.** Um título grande e em negrito tira a marca do padrão premium.

## 4. Componentes

- **Botão principal:**
  - fundo Marrom Profundo e texto Off White, ou fundo Bege Bronze e texto Marrom Profundo;
  - Montserrat 600 em caixa alta, com espaçamento 0.12em a 0.2em;
  - cantos pouco arredondados (4 a 6 px);
  - sem gradiente e sem sombra pesada.
- **Botão secundário:** contorno de 1 px em Bege ou Taupe, fundo transparente.
- **Cartão:**
  - fundo `#FCFAF7` sobre Off White (ou `#3A302A` sobre Marrom);
  - borda de 1 px `#E7E1DA`;
  - sombra quase invisível ou nenhuma;
  - nunca cartão dentro de cartão.
- **Ícone informativo:** sempre num container (`w-7 h-7 rounded-md bg-[#B87333]/15`), com a cor da paleta mineral do assunto, como manda a seção 3.4 do `AGENTS.md`. Ícones Lucide de um só traço e de um só peso.
- **Filete:** linha de 1 px em Bege Bronze sob título ou frase de destaque, como nos Reels.
- **Assinatura clínica:** presente no rodapé de todas as páginas:
  - "Dr. Felipe de Bulhões";
  - "Médico";
  - CRM-SP 202291;
  - RQE 146538 (Urologia);
  - RQE 114019 (Cirurgia Geral).
- **Monograma FB:** sempre do vetor oficial (`isotipo-fb.svg` / `logo-landscape.svg`). Nunca desenhar nem gerar um "FB" novo.

## 5. Layout e espaçamento

- Escala de espaçamento em múltiplos de 8 px (8, 16, 24, 32, 48, 64, 96, 128).
- Respiro amplo: seções nobres com 96 a 128 px de margem vertical no computador e 56 a 72 px no celular.
- Varie o ritmo entre seções. Nem todas devem ter o mesmo espaçamento, e o mesmo bloco de 3 colunas não deve se repetir na página toda.
- Largura de leitura do texto: 60 a 75 caracteres por linha (cerca de 680 a 760 px).
- Alinhamento à esquerda no texto corrido. Use centralização só em capa, citação curta ou fecho.

## 6. Profundidade e materiais

A profundidade vem de material e de luz quente, não de sombra digital:
- marrom sobre café;
- filete champagne;
- textura sutil de papel ou couro quando couber;
- fotografia com luz de 2700 K a 3000 K.

Sombras, quando houver, são curtas e com cor marrom (`rgba(46,37,32,0.08)`), nunca cinza azulado. Animações de interface entre 150 e 300 ms, com easing suave. Nada piscando, quicando ou girando sem motivo.

## 7. Faça e não faça

| Faça | Não faça |
|---|---|
| Marrom Profundo ou Off White como base | Preto puro, gradiente roxo, neon |
| Bege Bronze só como acento (10%) | Dourado brilhante ou amarelo vivo |
| Trajan pequeno e espaçado nos títulos | Título enorme em negrito |
| Callingstone só no nome do logotipo | Callingstone em título ou botão |
| Ilustração, diagrama e objeto didático em tema clínico | Foto explícita, antes e depois sem regra do CFM |
| Assinatura com "Médico", CRM e RQE em toda página | Página sem identificação profissional |
| "Avaliação individual", "decisão informada" | "Resultado garantido", "sem nenhum risco", "faça agora" |
| Monograma do vetor oficial | Monograma gerado ou redesenhado por IA |

## 8. Responsivo

- Comece pelo celular: a maior parte do tráfego vem do Instagram.
- Margem lateral mínima de 16 px e nenhuma rolagem horizontal.
- Alvo de toque mínimo de 44 × 44 px; o botão do WhatsApp e o de agendar ficam ao alcance do polegar.
- No celular, título Trajan entre 20 e 28 px; texto Montserrat a partir de 16 px.
- Imagens com `width`/`height` declarados (sem pulo de layout) e formato moderno (AVIF/WebP).
- O modo escuro, quando existir, inverte as bases: fundo Marrom Profundo, texto Off White, acento Bege Bronze.

## 9. Guia para o agente

Antes de criar ou mexer em qualquer interface:
1. Leia este arquivo e, em caso de dúvida, o manual de marca.
2. Use os tokens de `client/public/brand/brand-tokens.css` ou as variáveis de `client/src/index.css`. Não invente cor nova.
3. Textos clínicos seguem a seção 5 do `AGENTS.md` (Resolução CFM 2.336/2023) e o tom da seção 7 do manual.
4. Antes de entregar, passe o **checklist das 12 marcas de "cara de IA"** abaixo. Cada item marcado precisa ser corrigido ou justificado para ele.
5. Mostre a peça para a aprovação dele. Opções diferentes vão lado a lado; a decisão é dele.

### Checklist: 12 marcas de "cara de IA"

Lista do guia "3 Skills do Claude Code que Todo Designer Deveria Instalar" (VibeHub Academy, lido em 06/12/2026), com a regra da marca ao lado.

| # | Marca de IA | Regra da marca |
|---|---|---|
| 1 | Fonte Inter como padrão em tudo | Montserrat no texto, Trajan Pro 3 nos títulos |
| 2 | Gradiente roxo ou violeta no topo e nos botões | Cores chapadas da paleta terrosa |
| 3 | Cartões dentro de cartões | Um nível de cartão; separar com filete ou espaço |
| 4 | Baixo contraste entre texto e fundo | Conferir 4,5:1 no texto e 3:1 no título grande |
| 5 | Grade de 3 colunas igual em toda página | Variar a composição por seção |
| 6 | Emoji em título e cabeçalho | Nenhum emoji; ícone no container padrão, se precisar |
| 7 | Botão com gradiente e sombra pesada | Botão chapado, sombra mínima ou nenhuma |
| 8 | Animações acima de 400 ms em tudo | 150 a 300 ms, só onde ajuda a entender |
| 9 | Ícones Lucide aleatórios, sem consistência | Mesmo traço, mesmo tamanho, cor da paleta mineral pelo assunto |
| 10 | Bolha decorativa em SVG atrás do título do topo | Sem enfeite; foto real ou fundo de material |
| 11 | Mesmo espaçamento entre todas as seções | Ritmo variado na escala de 8 px |
| 12 | Texto cinza claro sobre fundo cinza claro | Texto Marrom Profundo ou Café sobre Off White |
