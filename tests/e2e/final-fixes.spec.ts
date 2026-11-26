import { test, expect } from "@playwright/test";

const gapBelowHeader = (sel: string) =>
  `(() => {
    const h = document.querySelector("header.header").getBoundingClientRect().bottom;
    return document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect().top - h;
  })()`;

test.describe("cabecalho fixo", () => {
  test("A1 depois de rolar 1500px o cabecalho segue no topo com o WhatsApp visivel", async ({ page }) => {
    await page.goto("/");
    await page.mouse.move(400, 400);
    await page.mouse.wheel(0, 1500);
    await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 8000 }).toBeGreaterThan(1000);
    const top = await page.locator("header.header").evaluate((e) => e.getBoundingClientRect().top);
    expect(Math.abs(top)).toBeLessThanOrEqual(1);
    await expect(page.locator("header .btn")).toBeInViewport();
  });

  test("A1 clicar num link do menu nao deixa o titulo da secao sob o cabecalho", async ({ page }) => {
    await page.goto("/");
    await page.locator("header nav a[href='#duvidas']").click();
    await expect
      .poll(() => page.evaluate(`(${gapBelowHeader("#duvidas h2")} >= -1)`), { timeout: 8000 })
      .toBe(true);
    await page.waitForTimeout(1500);
    const gap = (await page.evaluate(gapBelowHeader("#duvidas h2"))) as number;
    expect(gap).toBeGreaterThanOrEqual(-1);
  });

  test("A1 ancora #contato funciona sem javascript e respeita o cabecalho", async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto("/#contato");
    const gap = (await page.evaluate(gapBelowHeader("#contato h2"))) as number;
    expect(gap).toBeGreaterThanOrEqual(-1);
    await ctx.close();
  });

  test("A1 o textarea tem data-lenis-prevent", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#contact-form textarea")).toHaveAttribute("data-lenis-prevent", "");
  });
});

test.describe("impressao", () => {
  test("A3 em print tudo aparece sem rolar", async ({ page }) => {
    await page.goto("/");
    await page.emulateMedia({ media: "print" });
    const r = await page.evaluate(() => {
      const sel = "[data-reveal], [data-step], [data-statement-word], [data-hero-line], [data-badge]";
      const bad = [...document.querySelectorAll(sel)].filter((e) => getComputedStyle(e).opacity !== "1");
      const pos = getComputedStyle(document.querySelector("header.header")!).position;
      const prog = document.getElementById("progress");
      return { bad: bad.length, pos, progHidden: !prog || getComputedStyle(prog).display === "none" };
    });
    expect(r.bad).toBe(0);
    expect(r.pos).not.toBe("sticky");
    expect(r.progHidden).toBe(true);
  });
});

test.describe("primeira dobra", () => {
  test("A2 CTA e foto do hero nao dependem do pacote (sem data-reveal)", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".hero .actions[data-reveal]")).toHaveCount(0);
    await expect(page.locator(".hero .portrait[data-reveal]")).toHaveCount(0);
  });

  test("E3 a foto do hero e a de cirurgia, com prioridade alta, sem upscale", async ({ page }) => {
    await page.goto("/");
    const img = page.locator(".hero .portrait img");
    await expect(img).toHaveAttribute("alt", /Equipe veterinária durante um procedimento cirúrgico/);
    await expect(img).toHaveAttribute("fetchpriority", "high");
    await expect(img).toHaveAttribute("loading", "eager");
    const widths: number[] = await img.evaluate((e) =>
      [...(e.getAttribute("srcset") ?? "").matchAll(/ (\d+)w/g)].map((m) => Number(m[1])),
    );
    expect(widths.length).toBeGreaterThan(0);
    expect(Math.max(...widths)).toBeLessThanOrEqual(907);
  });

  test("E3 a pagina nao referencia bomba-2 e usa o recorte TCI", async ({ page }) => {
    const res = await page.goto("/");
    const html = await res!.text();
    expect(html).not.toContain("bomba-2");
    expect(html).toContain("bomba-tci");
    await expect(page.locator("#anestesia img")).toHaveAttribute("alt", /modo TCI/);
    await expect(page.locator("#sobre img")).toHaveAttribute("alt", /empilhadas/);
  });
});

test.describe("ancoras e revelacao", () => {
  test("B deep link em #contato e volta ao topo: nada fica oculto", async ({ page }) => {
    await page.goto("/#contato");
    await page.waitForTimeout(800);
    await page.evaluate(() => window.scrollTo(0, 0));
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y <= height; y += 400) {
      await page.evaluate((v) => window.scrollTo(0, v), y);
      await page.waitForTimeout(120);
    }
    await expect
      .poll(
        () =>
          page
            .locator("[data-reveal]")
            .evaluateAll((els) => els.filter((e) => getComputedStyle(e).opacity !== "1").length),
        { timeout: 8000 },
      )
      .toBe(0);
  });
});

test.describe("copia e SEO", () => {
  test("A4 meta robots noindex enquanto nao ha CRMV", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
  });

  test("A4 textos revisados", async ({ page }) => {
    await page.goto("/");
    const text = await page.evaluate(() => document.body.innerText);
    const h1 = ((await page.locator("h1").textContent()) ?? "").replace(/\s+/g, " ").trim();
    expect(h1).toBe("Anestesia segura do começo ao fim.");
    expect(text).toContain("Sou médico-veterinário com foco em anestesia");
    expect(text).toContain("µg/mL");
    expect(text).not.toContain("anestesiologista veterinário em Natal");
    expect(text).not.toContain("Bombeiro que programa");
    expect(text).not.toContain("recuperação tranquila");
    await expect(page.locator(".proof")).toHaveAttribute("aria-label", "Formação e foco");
  });

  test("B formacao e estagio aparecem no Sobre", async ({ page }) => {
    await page.goto("/");
    const about = await page.locator("#sobre").innerText();
    expect(about).toContain("Universidade Potiguar (UNP)");
    expect(about).toContain("Natal Pet Center (100 h, 2024)");
  });

  test("Sobre conta a trajetoria: funcao, ligas, cursos com ano e bombeiro/desenvolvedor", async ({ page }) => {
    await page.goto("/");
    const about = page.locator("#sobre");
    await expect(about.locator(".role")).toHaveText(/Médico-veterinário · Anestesia veterinária/);
    let text = await about.innerText();
    for (const tab of await about.getByRole("tab").all()) {
      await tab.click();
      text += " " + (await about.innerText());
    }
    for (const part of [
      "LAAV — Liga Acadêmica de Anestesiologia Veterinária",
      "LACCAGA — Liga Acadêmica de Clínica, Cirurgia e Anestesiologia de Grandes Animais",
      "Anestesia total intravenosa — TIVAVET (2025)",
      "Fluidoterapia em cães e gatos (2024)",
      "Urgência e emergência na rotina clínica de cães e gatos (2024)",
      "Corpo de Bombeiros do Rio Grande do Norte",
      "desenvolvedor",
    ]) {
      expect(text).toContain(part);
    }
    // texto mais rico: tres paragrafos de corpo alem da funcao
    expect(await about.locator(".text p:not(.role)").count()).toBe(3);
  });

  test("B JSON-LD tem logo e image absolutos; descricao local", async ({ page }) => {
    await page.goto("/");
    const data = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? "");
    expect(data.logo).toBe("https://vetwithjeff.github.io/logo.png");
    expect(data.image).toBe("https://vetwithjeff.github.io/logo.png");
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      /^Anestesia veterinária em Natal e região/,
    );
  });

  test("B icones leves em vez do logo de 1024px", async ({ page, request }) => {
    await page.goto("/");
    await expect(page.locator('link[rel="icon"]')).toHaveAttribute("href", "/favicon-32.png");
    await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute("href", "/apple-touch-icon.png");
    for (const u of ["/favicon-32.png", "/apple-touch-icon.png"]) {
      expect((await request.get(u)).status()).toBe(200);
    }
    const sizes: number[] = await page
      .locator("header img, footer img")
      .evaluateAll((els) => els.map((e) => (e as HTMLImageElement).naturalWidth));
    for (const w of sizes) expect(w).toBeLessThanOrEqual(112);
  });

  test("B rodape sem redes sociais nao renderiza lista", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("footer .social")).toHaveCount(0);
  });
});

test.describe("contato", () => {
  test("B seletor comeca vazio e a mensagem nao diz Cirurgia sozinha", async ({ page }) => {
    await page.addInitScript(() => {
      (window as any).__opened = [];
      window.open = ((url: string) => {
        (window as any).__opened.push(url);
        return null;
      }) as typeof window.open;
    });
    await page.goto("/");
    await expect(page.locator("#contact-form select[name=caseType]")).toHaveValue("");
    await page.locator("#contact-form button[type=submit]").click();
    const opened: string[] = await page.evaluate(() => (window as any).__opened);
    expect(new URL(opened[0]).searchParams.get("text")).not.toContain("Tipo de caso");
  });

  test("B sem JS o formulario abre o WhatsApp (GET em wa.me)", async ({ page }) => {
    await page.goto("/");
    const f = page.locator("#contact-form");
    await expect(f).toHaveAttribute("action", "https://wa.me/5584994139093");
    await expect(f).toHaveAttribute("method", "get");
    await expect(f).toHaveAttribute("target", "_blank");
    await expect(f).toHaveAttribute("rel", "noopener");
    const hidden = f.locator("input[type=hidden][name=text]");
    await expect(hidden).toHaveCount(1);
    expect(await hidden.getAttribute("value")).toContain("Olá, Jeff!");
  });
});
