import { expect, test } from "@playwright/test";
import { skipWithoutPages } from "../support/guard";
import { artifacts, pages } from "../support/site";

skipWithoutPages();

for (const url of pages) {
  test(`seo ${url}`, async ({ page }) => {
    await page.goto(url);

    await expect(page.getByRole("heading", { level: 1 }), "um único h1").toHaveCount(1);
    await expect(page, "title").toHaveTitle(/\S/);
    await expect(page.locator('meta[name="description"]'), "meta description").toHaveAttribute(
      "content",
      /\S/,
    );

    // Todo bloco JSON-LD precisa ser JSON válido.
    const blocks = await page
      .locator('script[type="application/ld+json"]')
      .evaluateAll((nodes) => nodes.map((node) => node.textContent ?? ""));
    for (const block of blocks) {
      expect(() => JSON.parse(block), "JSON-LD inválido").not.toThrow();
    }
  });

  test(`canonical ${url}`, async ({ page }) => {
    test.skip(
      !artifacts.siteConfigured,
      "PENDENTE: `site` não definido em astro.config.mjs (domínio do Celo, issue #3).",
    );
    await page.goto(url);
    const canonical = page.locator('link[rel="canonical"]');
    await expect(canonical).toHaveCount(1);
    await expect(canonical).toHaveAttribute("href", /^https:\/\//);
  });
}

test("robots.txt responde 200", async ({ request }) => {
  test.skip(!artifacts.robots, "PENDENTE: public/robots.txt ainda não existe (SEO, issue #9).");
  const response = await request.get("/robots.txt");
  expect(response.status()).toBe(200);
});

test("sitemap responde 200", async ({ request }) => {
  test.skip(!artifacts.sitemap, "PENDENTE: sitemap ainda não gerado (SEO, issue #9).");
  const index = await request.get("/sitemap-index.xml");
  const single = index.ok() ? index : await request.get("/sitemap.xml");
  expect(single.status()).toBe(200);
});
