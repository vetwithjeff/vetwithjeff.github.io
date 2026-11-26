import { test, expect } from "@playwright/test";
import { findBanned, readDistHtml } from "../helpers/banned";

test("existem as secoes com ids", async ({ page }) => {
  await page.goto("/");
  for (const id of ["sobre", "anestesia", "como-trabalho", "duvidas", "contato"]) {
    await expect(page.locator(`section#${id}`)).toHaveCount(1);
  }
});

test("processo tem 4 passos numerados", async ({ page }) => {
  await page.goto("/");
  const steps = page.locator("#como-trabalho [data-step]");
  await expect(steps).toHaveCount(4);
  for (let i = 0; i < 4; i++) {
    await expect(steps.nth(i)).toContainText(String(i + 1));
  }
});

test("faq tem entre 5 e 8 details, todos abriveis por teclado", async ({ page }) => {
  await page.goto("/");
  const items = page.locator("#duvidas details");
  const n = await items.count();
  expect(n).toBeGreaterThanOrEqual(5);
  expect(n).toBeLessThanOrEqual(8);
  for (let i = 0; i < n; i++) {
    const item = items.nth(i);
    await item.locator("summary").focus();
    await page.keyboard.press("Enter");
    await expect(item).toHaveAttribute("open", "");
  }
});

test("faq explica TIVA e TCI com limites", async ({ page }) => {
  await page.goto("/");
  const faq = page.locator("#duvidas");
  await expect(faq.locator("summary", { hasText: "O que é TIVA?" })).toHaveCount(1);
  await expect(faq.locator("summary", { hasText: "O que é TCI e quando ela não se aplica?" })).toHaveCount(1);
  await expect(faq).toContainText("peso e idade do paciente");
});

test("precisao: introducao, dois cartoes, nota e legenda do visor", async ({ page }) => {
  await page.goto("/");
  const sec = page.locator("#anestesia");
  await expect(sec.locator("[data-precision-intro]")).toContainText("TIVA é a anestesia total intravenosa");
  const cards = sec.locator("[data-compare-card]");
  await expect(cards).toHaveCount(2);
  await expect(cards.nth(0)).toContainText("Infusão manual");
  await expect(cards.nth(1)).toContainText("Infusão alvo-controlada (TCI)");
  await expect(sec.locator("[data-compare-note]")).toContainText("Cada modo tem indicações e limites");
  await expect(sec.locator("[data-dose-caption]")).toContainText(
    "Exemplo de concentração-alvo exibida no visor da bomba",
  );
  await expect(sec.locator("[data-dose]")).toHaveText("3,70");
});

test("precisao: cartoes lado a lado no desktop e empilhados no mobile", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  let b = await page.locator("[data-compare-card]").evaluateAll((els) => els.map((e) => e.getBoundingClientRect()));
  expect(Math.abs(b[0].top - b[1].top)).toBeLessThan(2);
  await page.setViewportSize({ width: 375, height: 812 });
  b = await page.locator("[data-compare-card]").evaluateAll((els) => els.map((e) => e.getBoundingClientRect()));
  expect(b[1].top).toBeGreaterThan(b[0].bottom - 2);
});

test("passos do processo com o texto novo", async ({ page }) => {
  await page.goto("/");
  const steps = page.locator("#como-trabalho [data-step]");
  await expect(steps.nth(0)).toContainText("avalio o risco anestésico antes de qualquer decisão");
  await expect(steps.nth(1)).toContainText("da medicação pré-anestésica à indução");
  await expect(steps.nth(2)).toContainText("nem superficial, nem profundo demais");
  await expect(steps.nth(3)).toContainText("controle da dor durante a recuperação anestésica");
});

test("nenhuma dose ou farmaco vaza no texto, atributos, meta e JSON-LD", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const text = await page.evaluate(() => document.documentElement.textContent ?? "");
  const meta = await page.evaluate(() =>
    [
      document.title,
      ...[...document.querySelectorAll("meta[content]")].map((e) => e.getAttribute("content") ?? ""),
      ...[...document.querySelectorAll("[title],[alt],[aria-label],[aria-description]")].flatMap((e) =>
        ["title", "alt", "aria-label", "aria-description"].map((a) => e.getAttribute(a) ?? ""),
      ),
      ...[...document.querySelectorAll('script[type="application/ld+json"]')].map((e) => e.textContent ?? ""),
    ].join(" | "),
  );
  // positivos: pagina em branco nao passa
  expect(text.length).toBeGreaterThan(1000);
  expect(text).toContain("TIVA");
  expect(text).toContain("TCI");
  expect(meta.length).toBeGreaterThan(100);
  expect(findBanned(text), "texto").toEqual([]);
  expect(findBanned(meta), "meta/atributos/JSON-LD").toEqual([]);
  const alt = (await page.locator("#anestesia img").getAttribute("alt")) ?? "";
  expect(alt.length).toBeGreaterThan(10);
});

test("nenhum farmaco ou dose no HTML gerado em dist/", async () => {
  const files = readDistHtml();
  const all = files.map((f) => f.html).join(" ");
  expect(all).toContain("TIVA");
  expect(all).toContain("TCI");
  for (const f of files) {
    expect(findBanned(f.html), f.file).toEqual([]);
  }
});

test("sem null/undefined no texto e sem CRMV no rodape", async ({ page }) => {
  await page.goto("/");
  const text = await page.evaluate(() => document.body.innerText);
  expect(text).not.toContain("null");
  expect(text).not.toContain("undefined");
  const footer = await page.locator("footer").innerText();
  expect(footer).not.toContain("CRMV");
  await expect(page.locator("footer a[href='tel:+5584994139093']")).toHaveCount(1);
  await expect(page.locator("footer a[href^='mailto:']")).toHaveCount(1);
});

test("json-ld valido de VeterinaryCare", async ({ page }) => {
  await page.goto("/");
  const raw = await page
    .locator('script[type="application/ld+json"]')
    .textContent();
  const data = JSON.parse(raw ?? "");
  expect(data["@type"]).toBe("VeterinaryCare");
  expect(data.telephone).toBe("+5584994139093");
});

test("canonical e open graph", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://vetwithjeff.github.io/",
  );
  await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute(
    "content",
    "pt_BR",
  );
  await expect(page.locator('meta[property="og:image"]')).toHaveCount(0);
});

test("ganchos de animacao existem", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("[data-count]")).toHaveCount(3);
  const c = page.locator("[data-count]").first();
  expect(await c.getAttribute("data-count-final")).toBe(await c.textContent());
  expect(await page.locator("[data-statement-word]").count()).toBeGreaterThan(5);
  await expect(page.locator("[data-step-line]")).toHaveCount(1);
  const dose = page.locator("[data-dose]");
  await expect(dose).toHaveText("3,70");
  await expect(dose).toHaveAttribute("data-dose-target", "3.7");
});

test("todo link do menu tem alvo", async ({ page }) => {
  await page.goto("/");
  const hrefs = await page
    .locator("header nav a")
    .evaluateAll((els) => els.map((e) => e.getAttribute("href")));
  for (const h of hrefs) {
    await expect(page.locator(h as string)).toHaveCount(1);
  }
});
