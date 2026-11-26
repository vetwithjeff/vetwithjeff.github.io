import { test, expect, type Page } from "@playwright/test";

const scrollTo = (page: Page, sel: string, block = "center") =>
  page.evaluate(
    ([s, b]) => document.querySelector(s)!.scrollIntoView({ block: b as ScrollLogicalPosition }),
    [sel, block],
  );
const ready = (page: Page) => page.waitForFunction(() => (window as any).__motionReady === true);

test.use({ viewport: { width: 1440, height: 900 } });

test("(a) contadores embaralham, terminam no texto final e ficam estaveis", async ({ page }) => {
  await page.goto("/");
  await ready(page);
  await page.evaluate(() => {
    const els = [...document.querySelectorAll("[data-count]")] as HTMLElement[];
    const w = { seen: [] as string[][], widths: els.map((e) => [e.getBoundingClientRect().width]) };
    (window as any).__rec = w;
    new MutationObserver(() => w.seen.push(els.map((e) => e.textContent ?? ""))).observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
    });
    const tick = () => {
      els.forEach((e, i) => w.widths[i].push(e.getBoundingClientRect().width));
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  await scrollTo(page, ".proof");
  const state = () =>
    page.evaluate(() => {
      const els = [...document.querySelectorAll("[data-count]")];
      const finals = els.map((e) => e.getAttribute("data-count-final"));
      const rec = (window as any).__rec;
      return {
        differed: (rec.seen as string[][]).some((row) => row.some((t, i) => t !== finals[i])),
        equal: els.every((e, i) => e.textContent === finals[i]),
      };
    });
  await expect.poll(async () => (await state()).differed, { timeout: 8000, intervals: [30] }).toBe(true);
  await expect.poll(async () => (await state()).equal, { timeout: 8000 }).toBe(true);
  for (let i = 0; i < 2; i++) {
    await page.waitForTimeout(200);
    expect((await state()).equal).toBe(true);
  }
  const spread: number[] = await page.evaluate(() =>
    ((window as any).__rec.widths as number[][]).map((ws) => Math.max(...ws) - Math.min(...ws)),
  );
  for (const d of spread) expect(d).toBeLessThanOrEqual(1);
});

test("(b) dose conta de 0 ate 3,70", async ({ page }) => {
  await page.goto("/");
  await ready(page);
  await page.evaluate(() => {
    (window as any).__dose = [];
    const el = document.querySelector("[data-dose]")!;
    new MutationObserver(() => (window as any).__dose.push(el.textContent)).observe(el, {
      subtree: true,
      childList: true,
      characterData: true,
    });
  });
  await scrollTo(page, ".precision");
  await expect(page.locator("[data-dose]")).toHaveText("3,70", { timeout: 8000 });
  await page.waitForTimeout(300);
  const seen: string[] = await page.evaluate(() => (window as any).__dose);
  expect(seen.some((t) => t !== "3,70")).toBe(true);
  await expect(page.locator("[data-dose]")).toHaveText("3,70");
});

test("(c) sublinhado do hero passa por escala intermediaria e termina em 1 sem transform inline", async ({ page }) => {
  await page.goto("/");
  const read = () =>
    page.evaluate(() => {
      const t = getComputedStyle(document.querySelector("[data-hero-underline]")!).transform;
      return t === "none" ? 1 : Number(t.match(/matrix\(([^,]+),/)![1]);
    });
  const samples: number[] = [];
  await expect
    .poll(
      async () => {
        const v = await read();
        samples.push(v);
        return v;
      },
      { timeout: 8000, intervals: [20] },
    )
    .toBe(1);
  expect(samples.some((v) => v > 0.02 && v < 0.98)).toBe(true);
  await expect
    .poll(() => page.evaluate(() => (document.querySelector("[data-hero-underline]") as HTMLElement).style.transform))
    .toBe("");
});

test("(d) #cursor existe no desktop e nao bloqueia o ponteiro", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#cursor")).toHaveCount(1);
  await page.mouse.move(300, 300);
  await page.mouse.move(420, 380);
  await expect
    .poll(() => page.evaluate(() => getComputedStyle(document.getElementById("cursor")!).pointerEvents))
    .toBe("none");
});

test.describe("toque", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 375, height: 812 } });
  test("(d2) #cursor nao existe em toque e nao ha overflow a 320px", async ({ page }) => {
    await page.goto("/");
    await ready(page);
    await page.setViewportSize({ width: 320, height: 700 });
    await expect(page.locator("#cursor")).toHaveCount(0);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(over).toBeLessThanOrEqual(0);
  });
});

test("(e) palavras da frase terminam visiveis", async ({ page }) => {
  await page.goto("/");
  await ready(page);
  const h = await page.evaluate(() => {
    const r = document.querySelector(".statement")!.getBoundingClientRect();
    return { top: r.top + scrollY, h: r.height };
  });
  for (let y = h.top - 600; y <= h.top + h.h + 200; y += 80) {
    await page.evaluate((v) => scrollTo(0, v), y);
    await page.waitForTimeout(40);
  }
  const displays = await page
    .locator("[data-statement-word]")
    .evaluateAll((els) => els.map((e) => getComputedStyle(e).display));
  for (const d of displays) expect(d).toBe("inline-block");
  await expect
    .poll(
      () =>
        page
          .locator("[data-statement-word]")
          .evaluateAll((els) => els.every((e) => getComputedStyle(e).opacity === "1")),
      { timeout: 8000 },
    )
    .toBe(true);
});

test("(f) apos rolar tudo nada fica semi-oculto nem com transform inline", async ({ page }) => {
  await page.goto("/");
  await ready(page);
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y <= height; y += 300) {
    await page.evaluate((v) => scrollTo(0, v), y);
    await page.waitForTimeout(100);
  }
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await expect
    .poll(
      () =>
        page.evaluate(() => {
          const els = [...document.querySelectorAll("[data-hero-line], [data-step], [data-statement-word]")];
          return (
            els.length > 0 &&
            els.every((e) => {
              const s = (e as HTMLElement).style;
              return Number(getComputedStyle(e).opacity) === 1 && (s.transform === "" || s.transform === "none");
            })
          );
        }),
      { timeout: 10000 },
    )
    .toBe(true);
});

test.describe("movimento reduzido", () => {
  test.use({ reducedMotion: "reduce" });
  test("(g) sem cursor e todos os ganchos mostram o texto final", async ({ page }) => {
    await page.goto("/");
    await page.waitForTimeout(500);
    await expect(page.locator("#cursor")).toHaveCount(0);
    await expect(page.locator("[data-dose]")).toHaveText("3,70");
    const counts = await page
      .locator("[data-count]")
      .evaluateAll((els) => els.map((e) => [e.textContent?.trim(), e.getAttribute("data-count-final")]));
    for (const [t, f] of counts) expect(t).toBe(f);
    const ops = await page
      .locator("[data-hero-line], [data-step], [data-statement-word], [data-badge]")
      .evaluateAll((els) => els.map((e) => getComputedStyle(e).opacity));
    expect(ops.length).toBeGreaterThan(0);
    for (const o of ops) expect(o).toBe("1");
    const tr = await page.evaluate(
      () => getComputedStyle(document.querySelector("[data-hero-underline]")!).transform,
    );
    expect(tr === "none" || tr === "matrix(1, 0, 0, 1, 0, 0)").toBe(true);
  });
});

test("(h) botao magnetico segue o ponteiro, volta e segue de novo", async ({ page }) => {
  await page.goto("/");
  await ready(page);
  const btn = page.locator("header [data-magnetic]");
  const tf = () => btn.evaluate((e) => getComputedStyle(e).transform);
  const ident = (t: string) => t === "none" || t === "matrix(1, 0, 0, 1, 0, 0)";
  const box = (await btn.boundingBox())!;
  const hover = async () => {
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.move(box.x + box.width * 0.9, box.y + box.height * 0.9, { steps: 4 });
  };
  await hover();
  await expect.poll(async () => ident(await tf()), { timeout: 4000 }).toBe(false);
  await page.mouse.move(box.x + box.width / 2, 400, { steps: 4 });
  await expect.poll(async () => ident(await tf()), { timeout: 4000 }).toBe(true);
  await hover();
  await expect.poll(async () => ident(await tf()), { timeout: 4000 }).toBe(false);
});

for (const hash of ["#contato", "#sobre"]) {
  test(`(i) link direto ${hash}: nada fica oculto`, async ({ page }) => {
    await page.goto("/" + hash);
    await ready(page);
    await page.waitForTimeout(1500);
    await expect
      .poll(
        () =>
          page.evaluate(() => {
            const els = [
              ...document.querySelectorAll("[data-hero-line], [data-step], [data-statement-word], [data-badge], [data-step-line], [data-hero-underline]"),
            ];
            return els
              .filter((e) => {
                const cs = getComputedStyle(e);
                const t = cs.transform;
                return Number(cs.opacity) !== 1 || !(t === "none" || t === "matrix(1, 0, 0, 1, 0, 0)");
              })
              .map((e) => e.outerHTML.slice(0, 60));
          }),
        { timeout: 10000 },
      )
      .toEqual([]);
  });
}
