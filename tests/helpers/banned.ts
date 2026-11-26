import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

// Nenhum farmaco nem dose pode aparecer no site (texto, atributos, meta, JSON-LD, HTML gerado).
export const BANNED = ["propofol", "mg/kg", "µg/kg", "ug/kg", "mg/ml"] as const;

export function findBanned(text: string): string[] {
  const t = text.toLowerCase();
  return BANNED.filter((w) => t.includes(w));
}

export function readDistHtml(): { file: string; html: string }[] {
  const dist = resolve(process.cwd(), "dist");
  if (!existsSync(dist)) throw new Error(`dist/ nao existe em ${dist}: rode "npm run build" antes.`);
  const out: { file: string; html: string }[] = [];
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      if (statSync(p).isDirectory()) walk(p);
      else if (name.endsWith(".html")) out.push({ file: p, html: readFileSync(p, "utf8") });
    }
  };
  walk(dist);
  if (out.length === 0) throw new Error(`dist/ nao tem nenhum .html (${dist}): o build falhou ou esta vazio.`);
  return out;
}
