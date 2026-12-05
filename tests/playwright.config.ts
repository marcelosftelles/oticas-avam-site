import { defineConfig, devices } from "@playwright/test";
import { baseURL, hasPages, isRemote, repoRoot } from "./support/site";

// Este arquivo fica em tests/ (e não na raiz) porque as ferramentas de QA têm
// package.json próprio, isolado do site: nada disso entra no build da Vercel.

const MOBILE = { width: 390, height: 844 };
const DESKTOP = { width: 1280, height: 800 };

// O Firefox não aceita `isMobile`; o viewport de 390 px já cobre o layout.
const engines = [
  { name: "chromium", device: devices["Desktop Chrome"], supportsMobileFlag: true },
  { name: "firefox", device: devices["Desktop Firefox"], supportsMobileFlag: false },
  { name: "webkit", device: devices["Desktop Safari"], supportsMobileFlag: true },
] as const;

const projects = engines.flatMap(({ name, device, supportsMobileFlag }) => [
  { name: `${name}-desktop`, use: { ...device, viewport: DESKTOP } },
  {
    name: `${name}-mobile`,
    use: {
      ...device,
      viewport: MOBILE,
      hasTouch: true,
      ...(supportsMobileFlag ? { isMobile: true } : {}),
    },
  },
]);

export default defineConfig({
  testDir: ".",
  testMatch: "**/*.spec.ts",
  outputDir: "test-results",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  // Sem retry: teste instável não é aprovado, tem de aparecer vermelho.
  retries: 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: [
    ["list"],
    ["html", { open: "never", outputFolder: "playwright-report" }],
    ["json", { outputFile: "test-results/resultado.json" }],
  ],
  use: {
    baseURL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
    locale: "pt-BR",
    timezoneId: "America/Recife",
  },
  projects: [
    // Testes das regras do gate (casos bons e ruins): sem navegador, sem páginas.
    { name: "unit", testMatch: /.*\.unit\.spec\.ts$/ },
    ...projects.map((project) => ({ ...project, testIgnore: /.*\.unit\.spec\.ts$/ })),
  ],
  // Sem páginas não há o que servir; os testes de página são pulados.
  webServer:
    hasPages && !isRemote
      ? {
          command: "npm run preview -- --host 127.0.0.1 --port 4321",
          cwd: repoRoot,
          url: baseURL,
          reuseExistingServer: !process.env.CI,
          timeout: 60_000,
        }
      : undefined,
});
