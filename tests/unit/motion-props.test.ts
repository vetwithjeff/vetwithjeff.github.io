import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Tripwire (nao e AST): olha so dentro dos parenteses de chamadas .to/.from/.fromTo/.set/.quickTo.
// Limites: nao segue variaveis (const props = { width: 1 }; gsap.to(el, props)), chaves computadas
// ([k]: 1) nem chamadas por outro nome; strings dentro do argumento podem gerar falso positivo
// se tiverem a forma `chave:`.
const NAMES =
  "width|height|top|left|right|bottom|inset|(?:min|max)-?(?:width|height)|(?:min|max)(?:Width|Height)|margin(?:-[a-z-]+|[A-Z]\\w*)?|padding(?:-[a-z-]+|[A-Z]\\w*)?";
const KEY = new RegExp(`(?:^|[\\s{,(])["']?(${NAMES})["']?\\s*:`, "g");
const SHORTHAND = new RegExp(`[{,]\\s*(${NAMES})\\s*(?=[,}])`, "g");
const STRING_ARG = new RegExp(`,\\s*["'](${NAMES})["']\\s*[,)]`, "g");
const CALL = /\.(to|from|fromTo|set|quickTo)\(/g;

function argsOf(src: string, open: number): string {
  let depth = 0;
  for (let i = open; i < src.length; i++) {
    if (src[i] === "(") depth++;
    else if (src[i] === ")" && --depth === 0) return src.slice(open, i + 1);
  }
  return src.slice(open);
}

export function bannedKeys(src: string): string[] {
  const found: string[] = [];
  for (const m of src.matchAll(CALL)) {
    const args = argsOf(src, m.index! + m[0].length - 1);
    for (const re of [KEY, SHORTHAND]) for (const k of args.matchAll(re)) found.push(k[1]);
    if (m[1] === "quickTo") for (const k of args.matchAll(STRING_ARG)) found.push(k[1]);
  }
  return found;
}

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

describe("propriedades animadas pelo gsap", () => {
  it("o detector pega chaves proibidas (auto-teste)", () => {
    expect(bannedKeys("gsap.to(el, { width: 100, x: 1 })")).toEqual(["width"]);
    expect(bannedKeys("tl.fromTo(a, { x: 0 }, { marginTop: 4, opacity: 1 })")).toEqual(["marginTop"]);
    expect(bannedKeys("gsap.set(el, { top: 0 })")).toEqual(["top"]);
    expect(bannedKeys('gsap.to(el, { "margin-top": 4 })')).toEqual(["margin-top"]);
    expect(bannedKeys("gsap.to(el, { 'width': 4 })")).toEqual(["width"]);
    expect(bannedKeys("gsap.to(el, { paddingLeft: 4, maxHeight: 2 })")).toEqual(["paddingLeft", "maxHeight"]);
    expect(bannedKeys('const x = gsap.quickTo(el, "width", { duration: 1 })')).toEqual(["width"]);
    expect(bannedKeys("gsap.to(el, { width, x: 1 })")).toEqual(["width"]);
    expect(bannedKeys("gsap.to(el, { x: 1, height })")).toEqual(["height"]);
  });

  it("nao acusa o que e permitido (auto-teste)", () => {
    expect(bannedKeys("gsap.to(el, { x: 1, scrollTrigger: { start: 'top 80%' } })")).toEqual([]);
    expect(bannedKeys('gsap.set(el, { transformOrigin: "left", clearProps: "opacity" })')).toEqual([]);
    expect(bannedKeys('gsap.quickTo(el, "x", { duration: 1 })')).toEqual([]);
    expect(bannedKeys("gsap.to(el, { x: (r.left + r.width) * 2 })")).toEqual([]);
  });

  it("nenhum arquivo de src/scripts anima propriedades de layout", () => {
    const files = walk("src/scripts").filter((f) => f.endsWith(".ts"));
    expect(files.length).toBeGreaterThan(0);
    for (const f of files) expect(bannedKeys(readFileSync(f, "utf8")), f).toEqual([]);
  });
});
