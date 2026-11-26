import { test, expect } from "@playwright/test";

test("h1 contem segura", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("h1")).toContainText("segura");
});

test("botao principal abre o whatsapp", async ({ page }) => {
  await page.goto("/");
  const href = await page.locator("[data-hero-cta]").getAttribute("href");
  expect(href?.startsWith("https://wa.me/5584994139093")).toBe(true);
});

test("links do menu apontam para as ancoras", async ({ page }) => {
  await page.goto("/");
  const hrefs = await page.locator("header nav a").evaluateAll((els) =>
    els.map((e) => e.getAttribute("href")),
  );
  expect(hrefs).toEqual(["#sobre", "#anestesia", "#como-trabalho", "#duvidas"]);
  await expect(page.locator("#contato")).toHaveCount(1);
});

test("formulario abre o whatsapp com o nome", async ({ page }) => {
  await page.addInitScript(() => {
    (window as any).__opened = [];
    window.open = ((url: string) => {
      (window as any).__opened.push(url);
      return null;
    }) as typeof window.open;
  });
  await page.goto("/");
  await page.locator("#contact-form input[name=name]").fill("Ana & Cia");
  await page.locator("#contact-form select[name=caseType]").selectOption("Cirurgia");
  await page.locator("#contact-form button[type=submit]").click();
  const opened: string[] = await page.evaluate(() => (window as any).__opened);
  expect(opened).toHaveLength(1);
  const url = new URL(opened[0]);
  expect(url.href.startsWith("https://wa.me/5584994139093")).toBe(true);
  const text = url.searchParams.get("text") ?? "";
  expect(text).toContain("Ana & Cia");
  expect(text).toContain("Cirurgia");
});

test("sem overflow horizontal em 320px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/");
  const over = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(over).toBeLessThanOrEqual(0);
});

test("sem crmv nao ha linha de CRMV nem nome pessoal", async ({ page }) => {
  await page.goto("/");
  const text = await page.evaluate(() => document.body.innerText);
  expect(text).not.toContain("CRMV");
  expect(text).not.toContain("Jefferson Lima");
});
