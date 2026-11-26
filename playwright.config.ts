import { defineConfig } from "@playwright/test";

// Porta dedicada: a suite sempre constroi e serve o proprio build (nunca reaproveita um `astro dev` na 4321).
const PORT = 4399;
const BASE_URL = `http://127.0.0.1:${PORT}`;

export default defineConfig({
  testDir: "tests/e2e",
  use: { baseURL: BASE_URL },
  webServer: {
    command: `npm run build && npm run preview -- --host 127.0.0.1 --port ${PORT}`,
    url: BASE_URL,
    reuseExistingServer: false,
    timeout: 180_000,
  },
});
