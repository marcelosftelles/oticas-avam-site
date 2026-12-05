import { expect, test } from "@playwright/test";
import { metaContent } from "../support/dom";
import { skipWithoutPages } from "../support/guard";
import { baseURL, distDir, pages } from "../support/site";
import {
  blocksEverything,
  declaredSitemaps,
  decodeSitemapBody,
  isSameOrigin,
  walkSitemaps,
} from "../support/seo-rules";
import { expectedCanonical, NO_SITE_REASON, resolveSiteUrl } from "../support/site-url";
import { existsSync } from "node:fs";
import path from "node:path";

// Regras de docs/seo/mapa-title-meta-headings.md, seções 1 e 4.
const TITLE_MAX = 60;
const DESCRIPTION_MAX = 155;
const FORBIDDEN_TERMS = [
  "melhor ótica",
  "menor preço",
  "revenda autorizada",
  "joaquim nabuco",
  "derby",
];

skipWithoutPages();

// Valor efetivo do `site` (variável de ambiente incluída). Lança erro se `site` estiver
// configurado e não puder ser resolvido: isso reprova, não pula.
const siteUrl = await resolveSiteUrl();

for (const url of pages) {
  test(`seo ${url}`, async ({ page }, testInfo) => {
    await page.goto(url);

    // `locator("h1")` (e não getByRole) para contar também um h1 escondido.
    const h1 = page.locator("h1");
    await expect.soft(h1, "um único h1, inclusive escondido").toHaveCount(1);
    await expect.soft(h1.first(), "h1 visível").toBeVisible();

    // Hierarquia sem salto: H1, depois no máximo um nível a mais por vez.
    const levels = await page
      .locator("h1, h2, h3, h4, h5, h6")
      .evaluateAll((nodes) => nodes.map((node) => Number(node.tagName.slice(1))));
    expect.soft(levels[0], "o primeiro heading deve ser o h1").toBe(1);
    levels.forEach((level, index) => {
      if (index > 0) {
        expect.soft(level, `salto de heading: h${levels[index - 1]} para h${level}`).toBeLessThanOrEqual(
          levels[index - 1] + 1,
        );
      }
    });

    // Uma única tag de cada, para não esconder duplicata atrás do primeiro valor.
    await expect.soft(page.locator("head title"), "uma única <title>").toHaveCount(1);
    await expect
      .soft(page.locator('meta[name="description"]'), "uma única meta description")
      .toHaveCount(1);

    const title = await page.title();
    expect.soft(title.trim(), "title presente").not.toBe("");
    expect.soft(title.length, `title com ${title.length} caracteres`).toBeLessThanOrEqual(TITLE_MAX);

    const description = await metaContent(page, 'meta[name="description"]');
    expect.soft(description?.trim() ?? "", "meta description presente").not.toBe("");
    expect.soft(
      (description ?? "").length,
      `description com ${(description ?? "").length} caracteres`,
    ).toBeLessThanOrEqual(DESCRIPTION_MAX);

    // noindex no HTML só reprova em produção (PRODUCTION=1). Antes do lançamento ele é
    // proposital (decisão do Orquestrador) e vira apenas um aviso no relatório.
    const robots = (await metaContent(page, 'meta[name="robots"]')) ?? "";
    if (/noindex/i.test(robots)) {
      if (process.env.PRODUCTION === "1") expect.soft(robots, "produção com noindex").not.toMatch(/noindex/i);
      else testInfo.annotations.push({ type: "noindex", description: `AVISO: meta robots="${robots}" (temporário até o lançamento).` });
    }

    // Todo bloco JSON-LD precisa ser JSON válido (conteúdo: ver pendentes.spec.ts).
    const blocks = await page
      .locator('script[type="application/ld+json"]')
      .evaluateAll((nodes) => nodes.map((node) => node.textContent ?? ""));
    for (const block of blocks) {
      expect.soft(() => JSON.parse(block), "JSON-LD inválido").not.toThrow();
    }

    // Termos proibidos pelo SEO, em qualquer parte do HTML (texto, alt, metas).
    const html = (await page.content()).toLowerCase();
    for (const term of FORBIDDEN_TERMS) {
      expect.soft(html, `termo proibido: "${term}"`).not.toContain(term);
    }
  });

  test(`open graph ${url}`, async ({ page }, testInfo) => {
    await page.goto(url);
    const og = (property: string) => metaContent(page, `meta[property="${property}"]`);

    for (const property of ["og:title", "og:description", "og:type"]) {
      expect.soft((await og(property))?.trim() ?? "", `${property} presente`).not.toBe("");
    }
    const ogDescription = (await og("og:description")) ?? "";
    expect.soft(ogDescription.length, "og:description até 155 caracteres").toBeLessThanOrEqual(
      DESCRIPTION_MAX,
    );
    const locale = await og("og:locale");
    if (locale !== null) expect.soft(locale, "og:locale").toBe("pt_BR");

    // og:image só é exigida quando existir: a imagem 1200x630 é PENDENTE do Celo.
    const image = await og("og:image");
    if (image === null) {
      testInfo.annotations.push({
        type: "og:image",
        description: "PENDENTE: sem og:image (imagem 1200x630 do Celo).",
      });
    } else {
      expect.soft(image, "og:image absoluta e https").toMatch(/^https:\/\/\S+/);
    }
  });

  test(`canonical e og:url ${url}`, async ({ page }) => {
    test.skip(!siteUrl, NO_SITE_REASON);
    await page.goto(url);
    const expected = expectedCanonical(siteUrl!, url);

    const canonical = page.locator('link[rel="canonical"]');
    await expect(canonical, "um único canonical").toHaveCount(1);
    await expect(canonical, "canonical = site + caminho").toHaveAttribute("href", expected);
    await expect(
      page.locator('meta[property="og:url"]'),
      "og:url igual ao canonical",
    ).toHaveAttribute("content", expected);
  });

  test.describe(`sem JavaScript ${url}`, () => {
    test.use({ javaScriptEnabled: false });

    test(`texto principal no HTML estático ${url}`, async ({ page }) => {
      await page.goto(url);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("h1")).not.toHaveText(/^\s*$/);
      const mainText = (await page.locator("main").innerText()).trim();
      expect(mainText.length, "texto dentro de <main> sem JS").toBeGreaterThan(0);
    });
  });
}

test("title e description únicos entre as páginas", async ({ page }) => {
  test.skip(pages.length < 2, "Só há uma página: nada a comparar ainda.");
  const titles = new Map<string, string>();
  const descriptions = new Map<string, string>();
  for (const url of pages) {
    await page.goto(url);
    const title = await page.title();
    const description = (await metaContent(page, 'meta[name="description"]')) ?? "";
    expect(titles.get(title), `title repetido em ${url}`).toBeUndefined();
    expect(descriptions.get(description), `description repetida em ${url}`).toBeUndefined();
    titles.set(title, url);
    descriptions.set(description, url);
  }
});

test("404 com title e description, sem noindex", async ({ page }) => {
  // O Lighthouse audita o 404.html e exige SEO = 100 nele também.
  test.skip(
    !existsSync(path.join(distDir, "404.html")),
    "PENDENTE: src/pages/404.astro ainda não existe (Frontend); o Lighthouse não audita a 404.",
  );
  await page.goto("/__rota-que-nao-existe__");
  await expect(page, "title da 404").toHaveTitle(/\S/);
  await expect(page.locator('meta[name="description"]'), "description da 404").toHaveAttribute(
    "content",
    /\S/,
  );
  const robots = (await metaContent(page, 'meta[name="robots"]')) ?? "";
  if (process.env.PRODUCTION === "1") {
    expect(robots, "404 com noindex reprova o SEO do Lighthouse").not.toMatch(/noindex/i);
  }
});

// ---------- robots.txt e sitemap: obrigatórios quando há `site` e páginas ----------

test("robots.txt: 200, sem Disallow: /, com Sitemap no mesmo host do site", async ({ request }) => {
  test.skip(!siteUrl, NO_SITE_REASON);
  // Sem seguir redirecionamento: um robots.txt que redireciona para outro domínio reprova.
  const response = await request.get("/robots.txt", { maxRedirects: 0 });
  expect(response.status(), "robots.txt precisa existir (public/robots.txt), sem redirecionar").toBe(200);
  const body = await response.text();
  expect(blocksEverything(body), "robots.txt bloqueia o site inteiro (Disallow: /)").toBe(false);

  const sitemaps = declaredSitemaps(body);
  expect(sitemaps.length, "linha Sitemap: ausente no robots.txt").toBeGreaterThan(0);
  for (const sitemap of sitemaps) {
    // Origem inteira (esquema, host e porta), não só o começo do texto. URL relativa reprova.
    expect(isSameOrigin(sitemap, siteUrl!), `Sitemap fora do domínio do site: ${sitemap}`).toBe(true);
  }
});

test("sitemap: toda origem no mesmo host do site, 200 e lista todas as páginas do build", async ({ request }) => {
  test.skip(!siteUrl, NO_SITE_REASON);
  const robots = await request.get("/robots.txt", { maxRedirects: 0 });
  const declared = declaredSitemaps(await robots.text());
  expect(declared.length, "robots.txt sem linha Sitemap:").toBeGreaterThan(0);

  // O arquivo vem de BASE_URL (preview ou local), mas só é buscado depois de a origem da URL
  // declarada ter sido conferida por walkSitemaps. Aceita .xml, .xml.gz e qualquer extensão.
  const fetchDocument = async (absolute: string): Promise<string> => {
    const declaredUrl = new URL(absolute);
    // Mantém caminho e query, trocando só a origem pela do ambiente testado (BASE_URL).
    const response = await request.get(new URL(declaredUrl.pathname + declaredUrl.search, baseURL).href, {
      maxRedirects: 0,
    });
    if (response.status() !== 200) throw new Error(`respondeu ${response.status()}`);
    return decodeSitemapBody(await response.body());
  };

  const { pageUrls, problems } = await walkSitemaps(declared, siteUrl!, fetchDocument);
  expect(problems, "problemas nos sitemaps").toEqual([]);
  for (const url of pages) {
    expect(pageUrls, `página fora do sitemap: ${url}`).toContain(expectedCanonical(siteUrl!, url));
  }
});
