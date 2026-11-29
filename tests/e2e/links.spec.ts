import { expect, test } from "@playwright/test";
import { skipWithoutPages } from "../support/guard";
import { baseURL, pages } from "../support/site";

skipWithoutPages();

// docs/security/REQUISITOS.md, seção 3.
const SHORTENERS = /(^|\.)(bit\.ly|tinyurl\.com|t\.co|goo\.gl|beacons\.ai|linktr\.ee)$/i;
const WHATSAPP = /^https:\/\/wa\.me\/55\d{10,11}(\?.*)?$/;
const PHONE = /^tel:\+55\d{10,11}$/;

for (const url of pages) {
  test(`links ${url}`, async ({ page, request }) => {
    await page.goto(url);
    const links = await page.getByRole("link").evaluateAll((anchors) =>
      (anchors as HTMLAnchorElement[]).map((a) => ({
        href: a.getAttribute("href") ?? "",
        target: a.getAttribute("target") ?? "",
        rel: a.getAttribute("rel") ?? "",
      })),
    );

    const origin = new URL(baseURL).origin;
    const internal = new Set<string>();

    for (const { href, target, rel } of links) {
      expect.soft(href, "link sem href").not.toBe("");
      expect.soft(href.toLowerCase(), `javascript: em ${href}`).not.toMatch(/^javascript:/);

      if (href.startsWith("#") || href.startsWith("mailto:")) continue;

      if (href.startsWith("tel:")) {
        expect.soft(href, `telefone fora do padrão: ${href}`).toMatch(PHONE);
        continue;
      }

      const resolved = new URL(href, new URL(url, baseURL));
      if (resolved.origin === origin) {
        internal.add(resolved.pathname);
        continue;
      }

      expect.soft(resolved.protocol, `link externo sem https: ${href}`).toBe("https:");
      expect.soft(resolved.hostname, `encurtador ou página de links: ${href}`).not.toMatch(SHORTENERS);
      if (resolved.hostname === "wa.me") {
        expect.soft(href, `número de WhatsApp fora do padrão: ${href}`).toMatch(WHATSAPP);
      }
      if (resolved.hostname.endsWith("google.com")) {
        expect.soft(`${resolved.hostname}${resolved.pathname}`, "Google só em /maps").toMatch(
          /^www\.google\.com\/maps/,
        );
      }
      if (target === "_blank") {
        expect.soft(rel.split(/\s+/), `rel de ${href}`).toEqual(
          expect.arrayContaining(["noopener", "noreferrer"]),
        );
      }
    }

    // Link interno quebrado: toda rota apontada precisa responder 200.
    for (const pathname of internal) {
      const response = await request.get(pathname);
      expect.soft(response.status(), `link interno quebrado: ${pathname}`).toBe(200);
    }
  });
}
