import { site } from "../content/site";

export interface WhatsAppInput {
  name?: string;
  caseType?: string;
  message?: string;
}

export function buildWhatsAppText({ name, caseType, message }: WhatsAppInput): string {
  const who = name?.trim();
  const parts = [
    who
      ? `Olá, Jeff! Meu nome é ${who} e gostaria de conversar sobre anestesia.`
      : "Olá, Jeff! Gostaria de conversar sobre anestesia.",
  ];
  if (caseType?.trim()) parts.push(`Tipo de caso: ${caseType.trim()}.`);
  if (message?.trim()) parts.push(message.trim());
  return parts.join("\n");
}

export const WHATSAPP_BASE = `https://wa.me/${site.phoneE164}`;

export function buildWhatsAppUrl(input: WhatsAppInput): string {
  return `${WHATSAPP_BASE}?text=${encodeURIComponent(buildWhatsAppText(input))}`;
}
