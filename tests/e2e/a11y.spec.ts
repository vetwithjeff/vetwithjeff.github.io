import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const TAGS = ["wcag2a", "wcag2aa", "wcag21aa"];

async function settle(page: Page) {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y <= h; y += 400) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await page.waitForTimeout(120);
  }
  // Fica no fim da pagina: o texto da secao "statement" e escalonado pela rolagem
  // (opacidade 0.12 ate ser lido), entao voltar ao topo geraria falso positivo de contraste.
  await page.waitForTimeout(1500);
}

async function serious(page: Page) {
  const r = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return r.violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`);
}

for (const vp of [
  { width: 1440, height: 900 },
  { width: 375, height: 812 },
]) {
  test(`axe sem violacoes serias em ${vp.width}px`, async ({ page }) => {
    await page.setViewportSize(vp);
    await settle(page);
    expect(await serious(page)).toEqual([]);
  });

  test(`axe sem violacoes serias em ${vp.width}px com movimento reduzido`, async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: vp, reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    expect(await serious(page)).toEqual([]);
    await ctx.close();
  });
}

test("imagens tem alt, um unico h1", async ({ page }) => {
  await page.goto("/");
  const missing = await page.$$eval("img", (imgs) =>
    imgs.filter((i) => !i.hasAttribute("alt")).map((i) => i.outerHTML.slice(0, 80)),
  );
  expect(missing).toEqual([]);
  await expect(page.locator("h1")).toHaveCount(1);
});

test("Tab alcanca menu, CTA do hero e FAQ com foco visivel", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.waitForLoadState("networkidle");

  const seen = { nav: new Set<string>(), cta: false, summaries: 0 };
  const summaryCount = await page.locator("summary").count();
  expect(summaryCount).toBeGreaterThan(0);
  const bad: string[] = [];

  for (let i = 0; i < 80 && seen.summaries < summaryCount; i++) {
    await page.keyboard.press("Tab");
    const info = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el) return null;
      const cs = getComputedStyle(el);
      return {
        tag: el.tagName,
        text: (el.textContent ?? "").trim().slice(0, 30),
        inNav: !!el.closest("header nav"),
        cta: el.hasAttribute("data-hero-cta"),
        outlineStyle: cs.outlineStyle,
        outlineWidth: parseFloat(cs.outlineWidth),
        outlineColor: cs.outlineColor,
        outlineOffset: parseFloat(cs.outlineOffset),
        boxShadow: cs.boxShadow,
      };
    });
    if (!info) continue;
    if (info.inNav) seen.nav.add(info.text);
    if (info.cta) seen.cta = true;
    if (info.tag === "SUMMARY") seen.summaries++;
    // Anel do projeto: verde (--green-900 = rgb(20, 83, 45)), com respiro (offset > 0).
    const hasRing =
      info.outlineStyle !== "none" &&
      info.outlineWidth >= 2 &&
      info.outlineOffset > 0 &&
      info.outlineColor === "rgb(20, 83, 45)";
    const hasShadow = info.boxShadow !== "none";
    if (!hasRing && !hasShadow) bad.push(`${info.tag} ${info.text}`);
  }

  expect(seen.nav.size).toBe(4);
  expect(seen.cta).toBe(true);
  expect(seen.summaries).toBe(summaryCount);
  expect(bad).toEqual([]);
});

function lum(hex: string) {
  const c = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => {
    const v = parseInt(c.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a: string, b: string) {
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

test("contraste do botao verde (white sobre green-900) >= 4.5", async ({ page }) => {
  await page.goto("/");
  const tokens = await page.evaluate(() => {
    const cs = getComputedStyle(document.documentElement);
    return {
      white: cs.getPropertyValue("--white").trim(),
      green: cs.getPropertyValue("--green-900").trim(),
    };
  });
  expect(contrast(tokens.white, tokens.green)).toBeGreaterThanOrEqual(4.5);
});
