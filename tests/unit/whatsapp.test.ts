import { describe, expect, it } from "vitest";
import { buildWhatsAppUrl } from "../../src/lib/whatsapp";

const BASE = "https://wa.me/5584994139093?text=";
const textOf = (url: string) => decodeURIComponent(url.slice(BASE.length));

describe("buildWhatsAppUrl", () => {
  it("usa mensagem padrao quando nao ha dados", () => {
    const url = buildWhatsAppUrl({});
    expect(url.startsWith(BASE)).toBe(true);
    expect(textOf(url).length).toBeGreaterThan(0);
  });

  it("codifica & e # e inclui nome e tipo de caso", () => {
    const url = buildWhatsAppUrl({ name: "Ana & Cia #1", caseType: "Cirurgia" });
    const text = textOf(url);
    expect(text).toContain("Ana & Cia #1");
    expect(text).toContain("Cirurgia");
    const raw = url.slice(BASE.length);
    expect(raw).not.toContain("&");
    expect(raw).not.toContain("#");
  });

  it("preserva acentos no ida e volta", () => {
    expect(textOf(buildWhatsAppUrl({ name: "José Lúcio" }))).toContain("José Lúcio");
  });

  it("nao corta mensagens longas", () => {
    const message = "a".repeat(2000);
    expect(textOf(buildWhatsAppUrl({ message }))).toContain(message);
  });
});
