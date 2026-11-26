import { test, expect } from "@playwright/test";

test("home carrega com título, h1 e idioma pt-BR", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/Vet with Jeff/);
  await expect(page.locator("h1").first()).toBeVisible();
  await expect(page.locator('html[lang="pt-BR"]')).toHaveCount(1);
});
