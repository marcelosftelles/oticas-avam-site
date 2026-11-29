import { expect, test } from "@playwright/test";
import { isRemote } from "../support/site";

// Valores de docs/security/headers.md. Os cabeçalhos vêm do vercel.json, então só
// existem no preview da Vercel, nunca no `astro preview` local.
test.skip(
  !isRemote || process.env.CHECK_HEADERS !== "1",
  "PENDENTE: roda só contra o preview da Vercel (BASE_URL e CHECK_HEADERS=1), após a issue #3.",
);

const EXPECTED: Record<string, RegExp> = {
  "strict-transport-security": /max-age=63072000;\s*includeSubDomains/,
  "x-content-type-options": /^nosniff$/,
  "referrer-policy": /^strict-origin-when-cross-origin$/,
  "x-frame-options": /^DENY$/,
  "cross-origin-opener-policy": /^same-origin$/,
  "permissions-policy": /^(?=.*camera=\(\))(?=.*microphone=\(\))(?=.*geolocation=\(\))(?=.*payment=\(\))(?=.*browsing-topics=\(\))/,
  "content-security-policy": /frame-ancestors 'none'/,
};

for (const path of ["/", "/__rota-que-nao-existe__"]) {
  test(`cabeçalhos de segurança em ${path}`, async ({ request }) => {
    const response = await request.get(path);
    const headers = response.headers();
    for (const [name, pattern] of Object.entries(EXPECTED)) {
      expect(headers[name], `cabeçalho ${name}`).toMatch(pattern);
    }
    expect(headers["content-security-policy"] ?? "", "CSP sem unsafe-eval").not.toContain(
      "unsafe-eval",
    );
    // Só na URL de produção (PRODUCTION=1): o preview da Vercel tem noindex por padrão.
    if (process.env.PRODUCTION === "1") {
      expect(headers["x-robots-tag"] ?? "", "produção com noindex").not.toMatch(/noindex/i);
    }
  });
}
