import { expect, test } from "@playwright/test";
import { watchPage } from "../support/console";
import { skipWithoutPages } from "../support/guard";
import { baseURL, pages } from "../support/site";

skipWithoutPages();

for (const url of pages) {
  test(`smoke ${url}`, async ({ page }) => {
    const problems = watchPage(page, new URL(baseURL).origin);

    const response = await page.goto(url, { waitUntil: "load" });
    expect(response?.status(), "status HTTP").toBe(200);

    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
    await expect(page.getByRole("main")).toBeVisible();

    // Sem rolagem horizontal no viewport do projeto (390 px ou 1280 px).
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, "rolagem horizontal em px").toBeLessThanOrEqual(0);

    expect(problems.consoleErrors, "erros no console (inclui violação de CSP)").toEqual([]);
    expect(problems.pageErrors, "exceções não tratadas").toEqual([]);
    expect(problems.failedResponses, "respostas 4xx/5xx").toEqual([]);
    // docs/security/REQUISITOS.md, seção 2: nada de terceiros no carregamento.
    expect(problems.thirdPartyRequests, "requisições a terceiros no carregamento").toEqual([]);
  });
}

test("favicon declarado ou /favicon.ico existe", async ({ page, request }) => {
  // Sem favicon o navegador pede /favicon.ico, recebe 404 e o Lighthouse registra
  // "errors-in-console", derrubando as Boas práticas.
  await page.goto(pages[0]);
  const declared = await page.locator('link[rel~="icon"]').count();
  if (declared === 0) {
    const response = await request.get("/favicon.ico");
    expect(response.status(), "sem <link rel=icon> e /favicon.ico responde 404").toBe(200);
  }
});

test("rota inexistente responde 404", async ({ request }) => {
  const response = await request.get("/__rota-que-nao-existe__");
  expect(response.status()).toBe(404);
});
