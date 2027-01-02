# Legenda dos códigos do WhatsApp (Ref: AR-xx)

Para a Bianca e para o Gabriel. Atualizada em 30/11/2026.

Toda mensagem que chega pelo site termina com um código, por exemplo **(Ref: AR-04)**. O código diz qual assunto a pessoa estava lendo quando clicou no WhatsApp. Ele é neutro de propósito: quem está perto do celular não lê o assunto.

Se a pessoa usou a busca do site (a lupa no topo) e depois chamou de uma página geral, como a de valores, o código mostra o assunto da página que ela escolheu na busca.

**A regra:** se a mensagem tem o código, **não pergunte de novo o que a pessoa quer.** Comece pelo assunto, com discrição. Exemplo para AR-04: "Que bom que você escreveu! Posso te passar os horários para a consulta sobre o procedimento que você viu no site?"

| Código | Assunto que a pessoa estava lendo |
|---|---|
| AR-00 | Geral: a página não indica um assunto (início, sobre, contato, locais, consulta). Aqui sim, pergunte com calma como pode ajudar. |
| AR-01 | Preenchimento peniano (engrossamento com ácido hialurônico) |
| AR-02 | Estética íntima (botox peniano, postectomia, escrotoplastia, curvatura) |
| AR-03 | Saúde sexual e hormônios (ereção, ejaculação, testosterona, prótese) |
| AR-04 | Vasectomia |
| AR-05 | Próstata (PSA, aumento, biópsia, prostatite) |
| AR-06 | Cálculo renal (pedra no rim) |
| AR-07 | Urodinâmica, incontinência e bexiga |
| AR-08 | Cirurgia robótica e minimamente invasiva |
| AR-09 | Câncer urológico (próstata, bexiga, rim, testículo) |
| AR-10 | Fertilidade e varicocele |
| AR-11 | Infecção urinária e ISTs |
| AR-12 | Metabolismo e canetas GLP-1 |
| AR-13 | Paciente com cirurgia marcada ou já operado (pré e pós-operatório) |

## A segunda parte do código: de onde a pessoa veio (desde dezembro de 2026)

O código pode vir com uma segunda parte, por exemplo **(Ref: AR-04 · IG-BIO)**. A primeira parte continua sendo o assunto, e a segunda diz por onde a pessoa chegou ao site. Você não precisa responder nada sobre isso nem perguntar. Serve só para a contagem.

| Segunda parte | De onde a pessoa veio |
|---|---|
| IG-BIO | Link da bio do Instagram |
| IG-LINK | Linktree do Instagram |
| IG-GUIA | Veio do Instagram e chamou pela página do guia do preenchimento (vem sempre com AR-01) |
| META-ANUNCIO | Anúncio do Instagram ou do Facebook que leva ao site |
| GOOGLE | Pesquisa no Google |
| GOOGLE-ADS | Anúncio do Google |
| SITE | Entrou direto no site ou sem marca |
| YT | YouTube |
| GUIA | Guia em PDF |
| CARTAO | Cartão de visita digital |

Quando a mensagem traz só **(Ref: IG-BIO)**, **(Ref: YT)** ou **(Ref: GUIA)**, sem AR, a pessoa clicou no link direto de agendar e não disse o assunto. Pergunte com calma como pode ajudar.

Às vezes vem embaixo uma linha como **[via: instagram/bio]**. Ela também é só para a contagem.

No Kommo, o lead ganha sozinho uma etiqueta de rota (ROTA-SITE, ROTA-INSTAGRAM, ROTA-ANUNCIO, VIA-INSTAGRAM, ROTA-YOUTUBE, ROTA-GUIA, ROTA-DOCTORALIA, ROTA-INDICACAO ou ROTA-SEM-MARCA). Não apague nem troque essas etiquetas.

## Cuidados

- **AR-01 e AR-02** (estética íntima): a pré-avaliação por vídeo é sem custo. Os outros assuntos usam a consulta paga, presencial ou teleconsulta (R$ 1.000, com retorno em até 30 dias).
- **AR-13:** pode ser alguém já operado com dúvida ou sintoma. Se falar em febre alta, sangramento, dor forte ou não conseguir urinar, a orientação é procurar o pronto-socorro e avisar o Dr. Felipe na hora.
- **No Kommo:** o lead pode receber a etiqueta com o próprio código (AR-04), nunca com o nome do assunto. Etiqueta que vira evento para a Meta não pode citar procedimento nem doença.
- Além do código, a mensagem pode trazer **[via: ...]**, que é a origem do clique (anúncio, Instagram, Google). Não precisa responder nada sobre isso.

## Onde a tabela é mantida

A fonte única é o arquivo `shared/topicCodes.ts` do site. Código novo entra nele, nesta legenda e nas regras do Gabriel ao mesmo tempo. Um teste automático do site falha se esta legenda ficar sem algum código.
