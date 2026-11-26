import { test, expect } from "@playwright/test";
import { LATE_BUNDLE_DELAY_MS, SAFETY_TIMEOUT_MS } from "./timing";

test.describe("sem javascript", () => {
  test.use({ javaScriptEnabled: false });
  test("(a) todo [data-reveal] tem opacidade 1 e o h1 aparece", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toBeVisible();
    const ops = await page
      .locator("[data-reveal]")
      .evaluateAll((els) => els.map((e) => getComputedStyle(e).opacity));
    expect(ops.length).toBeGreaterThan(0);
    for (const o of ops) expect(o).toBe("1");
  });
});

test.describe("movimento reduzido", () => {
  test.use({ reducedMotion: "reduce" });
  test("(b) sem barra, tudo visivel, contadores finais", async ({ page }) => {
    await page.goto("/");
    await page.waitForTimeout(500);
    await expect(page.locator("#progress")).toHaveCount(0);
    const ops = await page
      .locator("[data-reveal]")
      .evaluateAll((els) => els.map((e) => getComputedStyle(e).opacity));
    expect(ops.length).toBeGreaterThan(0);
    for (const o of ops) expect(o).toBe("1");
    const counts = await page
      .locator("[data-count]")
      .evaluateAll((els) => els.map((e) => [e.textContent?.trim(), e.getAttribute("data-count-final")]));
    expect(counts.length).toBeGreaterThan(0);
    for (const [t, f] of counts) expect(t).toBe(f);
    await expect(page.locator("[data-dose]").first()).toHaveText("3,70");
  });
});

test.describe("modo normal", () => {
  test("(c) #progress existe e o transform muda ao rolar", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#progress")).toHaveCount(1);
    const read = () =>
      page.evaluate(() => getComputedStyle(document.getElementById("progress")!).transform);
    const before = await read();
    await page.mouse.move(400, 400);
    await page.mouse.wheel(0, 1500);
    await expect.poll(read, { timeout: 8000 }).not.toBe(before);
  });

  test("(d0) abaixo da dobra comeca oculto e aparece ao rolar", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html.js")).toHaveCount(1);
    const idx = await page.evaluate(() => {
      const els = [...document.querySelectorAll("[data-reveal]")];
      return els.findIndex((e) => e.getBoundingClientRect().top > innerHeight * 1.5);
    });
    expect(idx).toBeGreaterThanOrEqual(0);
    const el = page.locator("[data-reveal]").nth(idx);
    await expect.poll(() => el.evaluate((e) => getComputedStyle(e).opacity)).toBe("0");
    await el.evaluate((e) => e.scrollIntoView({ block: "center" }));
    await expect.poll(() => el.evaluate((e) => getComputedStyle(e).opacity), { timeout: 8000 }).toBe("1");
    await expect
      .poll(() => el.evaluate((e) => getComputedStyle(e).transform), { timeout: 8000 })
      .toBe("none");
  });

  test("(e) ultimo [data-reveal] fica visivel no fim da pagina", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    const last = page.locator("[data-reveal]").last();
    await expect.poll(() => last.evaluate((e) => getComputedStyle(e).opacity), { timeout: 8000 }).toBe("1");
  });

  test("(d) nenhum [data-reveal] fica preso em opacidade 0", async ({ page }) => {
    await page.goto("/");
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y <= height; y += 400) {
      await page.evaluate((v) => window.scrollTo(0, v), y);
      await page.waitForTimeout(120);
    }
    expect(await page.locator("[data-reveal]").count()).toBeGreaterThan(0);
    await expect
      .poll(
        async () =>
          page
            .locator("[data-reveal]")
            .evaluateAll((els) => els.filter((e) => getComputedStyle(e).opacity !== "1").length),
        { timeout: 8000 },
      )
      .toBe(0);
  });
});

test("(f) bundle tardio: conteudo visivel e sem movimento depois", async ({ page }) => {
  await page.route("**/_astro/Base.astro_astro_type_script*.js", async (route) => {
    await new Promise((r) => setTimeout(r, LATE_BUNDLE_DELAY_MS));
    await route.continue();
  });
  await page.goto("/", { waitUntil: "commit" });
  // Passou o timeout de seguranca, mas o pacote ainda nao chegou.
  await page.waitForTimeout(SAFETY_TIMEOUT_MS + 400);
  const opacities = () =>
    page.locator("[data-reveal]").evaluateAll((els) => els.map((e) => getComputedStyle(e).opacity));
  const early = await opacities();
  expect(early.length).toBeGreaterThan(0);
  for (const o of early) expect(o).toBe("1");
  // Agora o pacote chega (atrasado) e nao pode reativar o movimento.
  await page.waitForTimeout(LATE_BUNDLE_DELAY_MS - SAFETY_TIMEOUT_MS + 1000);
  for (const o of await opacities()) expect(o).toBe("1");
  await expect(page.locator("#progress")).toHaveCount(0);
  await expect(page.locator("html.js")).toHaveCount(0);
});

const CHUNKS = /gsap|ScrollTrigger|lenis|reveal|progress/i;

test("R7 controle positivo: modo normal requisita os chunks de gsap/lenis", async ({ page }) => {
  const urls: string[] = [];
  page.on("request", (req) => urls.push(req.url()));
  await page.goto("/", { waitUntil: "networkidle" });
  expect(urls.filter((u) => CHUNKS.test(u)).length).toBeGreaterThan(0);
});

test.describe("R7", () => {
  test.use({ reducedMotion: "reduce" });
  test("movimento reduzido nao baixa gsap/lenis (nenhuma requisicao por nome de chunk)", async ({ page }) => {
    const urls: string[] = [];
    page.on("request", (req) => urls.push(req.url()));
    await page.goto("/", { waitUntil: "networkidle" });
    expect(urls.length).toBeGreaterThan(0);
    expect(urls.filter((u) => CHUNKS.test(u))).toEqual([]);
  });
});

const MODULES = /(hero|counters|statement|process|dose|cursor|magnetic)\.[\w-]+\.js/;

test.describe("R7b", () => {
  test.use({ reducedMotion: "reduce" });
  test("movimento reduzido nao baixa os modulos de animacao", async ({ page }) => {
    const urls: string[] = [];
    page.on("request", (req) => urls.push(req.url()));
    await page.goto("/", { waitUntil: "networkidle" });
    expect(urls.length).toBeGreaterThan(0);
    expect(urls.filter((u) => MODULES.test(u))).toEqual([]);
  });
});

test("R7b controle positivo: modo normal baixa os modulos de animacao", async ({ page }) => {
  const urls: string[] = [];
  page.on("request", (req) => urls.push(req.url()));
  await page.goto("/", { waitUntil: "networkidle" });
  expect(urls.filter((u) => MODULES.test(u)).length).toBeGreaterThanOrEqual(7);
});
