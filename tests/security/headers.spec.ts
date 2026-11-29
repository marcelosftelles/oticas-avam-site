import { test, expect } from "@playwright/test";
import { checkSecurityHeaders, isTrustedOrigin } from "../support/headers-rules";
import { baseURL, isRemote, pages } from "../support/site";

test.skip(!isRemote || process.env.CHECK_HEADERS !== "1", "Cabeçalhos da hospedagem são avaliados no job do preview.");
test.use({ extraHTTPHeaders: { "x-vercel-skip-toolbar": "1" } });

const expected = process.env.EXPECT_PAGES;
const routes = [
  { path: "/", status: expected === "false" ? 404 : expected === "true" ? 200 : null },
  ...pages.filter((path) => path !== "/").map((path) => ({ path, status: 200 })),
  { path: "/__rota-que-nao-existe__", status: 404 },
];

for (const route of routes) {
  test(`cabeçalhos de segurança: ${route.path}`, async ({ request, playwright }) => {
    expect(isTrustedOrigin(baseURL, process.env.PRODUCTION_ORIGIN), "origem do preview ou da produção").toBe(true);
    const url = new URL(route.path, baseURL);
    expect(url.origin).toBe(new URL(baseURL).origin);
    const response = await request.get(url.href, { maxRedirects: 0 });
    expect(route.status === null ? [200, 404] : [route.status]).toContain(response.status());

    const headers = response.headers();
    let metaCsp: string | null = null;
    if (response.status() === 200) {
      expect(headers["content-type"]).toMatch(/^text\/html\b/i);
      const browser = await playwright.chromium.launch();
      try {
        const page = await browser.newPage();
        // O parser do navegador lê HTML inerte, sem executar scripts do preview.
        metaCsp = await page.evaluate((html) => {
          const doc = new DOMParser().parseFromString(html, "text/html");
          return doc.head.querySelector<HTMLMetaElement>('meta[http-equiv="content-security-policy" i]')?.content ?? null;
        }, await response.text());
      } finally {
        await browser.close();
      }
    }
    expect(checkSecurityHeaders(headers, { metaCsp, requireMetaCsp: response.status() === 200 })).toEqual([]);
    if (process.env.PRODUCTION === "1") expect(headers["x-robots-tag"] ?? "").not.toMatch(/noindex/i);
  });
}
