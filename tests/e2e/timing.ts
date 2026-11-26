import { readFileSync } from "node:fs";
import { resolve } from "node:path";

// Le a constante do proprio Base.astro: se o timeout mudar la, os testes acompanham.
const src = readFileSync(resolve(process.cwd(), "src/layouts/Base.astro"), "utf8");
const m = src.match(/SAFETY_TIMEOUT_MS\s*=\s*(\d+)/);
if (!m) throw new Error("SAFETY_TIMEOUT_MS nao encontrado em Base.astro");

export const SAFETY_TIMEOUT_MS = Number(m[1]);
// O pacote chega bem depois do timeout de seguranca.
export const LATE_BUNDLE_DELAY_MS = SAFETY_TIMEOUT_MS + 2500;
