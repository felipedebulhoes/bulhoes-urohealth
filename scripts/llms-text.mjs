// Limpeza do texto de cada página antes de entrar no llms-full.txt.
// Tira as frases de botão e de chamada que se repetem em quase toda página,
// para sobrar mais conteúdo clínico por trecho lido pelas IAs.
export const INTERFACE_LINES = new Set([
  "Falar no WhatsApp",
  "Agendar Consulta WhatsApp",
  "Continue explorando",
  "#### Conteúdos relacionados",
  "Valor e reserva da consulta",
  "### Compartilhe informação confiável",
  "Ajude outras pessoas a encontrar conteúdo médico educativo.",
  "Quer conversar sobre o seu caso?",
  "Guia educativo",
  "###",
]);

// A assinatura fica uma vez por página.
export const SIGNATURE_LINE = "CRM-SP 202291 · RQE 146538 / RQE 114019";

export function stripInterfaceLines(text) {
  let hasSignature = false;
  return text
    .split("\n")
    .filter(line => {
      const value = line.trim();
      if (INTERFACE_LINES.has(value)) return false;
      if (value !== SIGNATURE_LINE) return true;
      if (hasSignature) return false;
      hasSignature = true;
      return true;
    })
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
