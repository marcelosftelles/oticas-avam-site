import { expect, test } from "@playwright/test";
import { checkSecurityHeaders, isTrustedOrigin } from "../support/headers-rules";

// Casos bons e ruins das regras de cabeçalhos (sem navegador, sem rede).

const GOOD: Record<string, string> = {
  "content-security-policy": "frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests",
  "strict-transport-security": "max-age=63072000; includeSubDomains",
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy":
    "accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=(), browsing-topics=()",
  "x-frame-options": "DENY",
  "cross-origin-opener-policy": "same-origin",
};
const GOOD_META =
  "default-src 'self';img-src 'self' data:;font-src 'self';connect-src 'self';frame-src 'none'; script-src 'self' 'sha256-xIb/Pa7FUshAu4ihwjchYcQpyCI8eS8kt40GpOAYCz8=' 'sha256-1BvDVWLr3QCC20uHhUDi27eDFVJpk1uMQJGIWKUks2I='; style-src 'self' ;";

const headersWith = (changes: Record<string, string | null>) => {
  const headers = { ...GOOD };
  for (const [name, value] of Object.entries(changes)) {
    if (value === null) delete headers[name];
    else headers[name] = value;
  }
  return headers;
};
const noMeta = { metaCsp: null, requireMetaCsp: false };
const withMeta = { metaCsp: GOOD_META, requireMetaCsp: true };

test.describe("Cabeçalhos de segurança", () => {
  test("caso bom: os valores do vercel.json passam, com e sem a meta", () => {
    expect(checkSecurityHeaders(GOOD, noMeta)).toEqual([]);
    expect(checkSecurityHeaders(GOOD, withMeta)).toEqual([]);
  });

  test("é tolerante só a maiúsculas, espaços e à ordem das permissões", () => {
    const reordered = headersWith({
      "strict-transport-security": "Max-Age=63072000;   includeSubdomains",
      "permissions-policy": "usb=(), accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), browsing-topics=()",
    });
    expect(checkSecurityHeaders(reordered, noMeta)).toEqual([]);
  });

  test("HSTS com preload, com outro max-age ou sem includeSubDomains reprova", () => {
    for (const value of [
      "max-age=63072000; includeSubDomains; preload",
      "max-age=31536000; includeSubDomains",
      "max-age=63072000",
    ]) {
      expect(checkSecurityHeaders(headersWith({ "strict-transport-security": value }), noMeta).join("|"), value).toContain("strict-transport-security");
    }
  });

  test("cada cabeçalho simples ausente ou com valor errado reprova", () => {
    expect(checkSecurityHeaders(headersWith({ "x-frame-options": "SAMEORIGIN" }), noMeta).join()).toContain("x-frame-options");
    expect(checkSecurityHeaders(headersWith({ "x-content-type-options": null }), noMeta).join()).toContain("x-content-type-options ausente");
    expect(checkSecurityHeaders(headersWith({ "referrer-policy": "no-referrer" }), noMeta).join()).toContain("referrer-policy");
    expect(checkSecurityHeaders(headersWith({ "cross-origin-opener-policy": "unsafe-none" }), noMeta).join()).toContain("cross-origin-opener-policy");
  });

  test("Permissions-Policy: cada uma das nove é exigida, com lista vazia, e sobra reprova", () => {
    for (const name of ["accelerometer", "camera", "geolocation", "gyroscope", "magnetometer", "microphone", "payment", "usb", "browsing-topics"]) {
      const without = GOOD["permissions-policy"].split(", ").filter((entry) => !entry.startsWith(`${name}=`)).join(", ");
      expect(checkSecurityHeaders(headersWith({ "permissions-policy": without }), noMeta).join(), name).toContain(`sem ${name}`);
    }
    expect(checkSecurityHeaders(headersWith({ "permissions-policy": GOOD["permissions-policy"].replace("camera=()", "camera=(self)") }), noMeta).join()).toContain("camera=(self)");
    expect(checkSecurityHeaders(headersWith({ "permissions-policy": `${GOOD["permissions-policy"]}, fullscreen=()` }), noMeta).join()).toContain("não prevista: fullscreen");
    expect(checkSecurityHeaders(headersWith({ "permissions-policy": null }), noMeta).join()).toContain("permissions-policy ausente");
  });

  test("CSP do cabeçalho: cada diretiva é exigida com o valor exato", () => {
    expect(checkSecurityHeaders(headersWith({ "content-security-policy": null }), noMeta).join()).toContain("content-security-policy ausente");
    for (const [directive, replacement] of [
      ["frame-ancestors 'none'", "frame-ancestors 'self'"],
      ["object-src 'none'", "object-src 'self'"],
      ["base-uri 'self'", "base-uri *"],
      ["form-action 'self'", "form-action https://exemplo.example"],
    ]) {
      const csp = GOOD["content-security-policy"].replace(directive, replacement);
      expect(checkSecurityHeaders(headersWith({ "content-security-policy": csp }), noMeta).length, directive).toBeGreaterThan(0);
    }
    for (const missing of ["frame-ancestors 'none'; ", "; upgrade-insecure-requests", "form-action 'self'; "]) {
      const csp = GOOD["content-security-policy"].replace(missing, "");
      expect(checkSecurityHeaders(headersWith({ "content-security-policy": csp }), noMeta).length, missing).toBeGreaterThan(0);
    }
  });

  test("política efetiva: unsafe-inline/eval, curinga, host de terceiro e data: em script-src reprovam", () => {
    const bad = (meta: string) => checkSecurityHeaders(GOOD, { metaCsp: meta, requireMetaCsp: true }).join("|");
    expect(bad(GOOD_META.replace("script-src 'self'", "script-src 'self' 'unsafe-inline'"))).toContain("'unsafe-inline'");
    expect(bad(GOOD_META.replace("script-src 'self'", "script-src 'self' 'unsafe-eval'"))).toContain("'unsafe-eval'");
    expect(bad(GOOD_META.replace("script-src 'self'", "script-src 'self' https:"))).toContain("curinga");
    expect(bad(GOOD_META.replace("connect-src 'self'", "connect-src *"))).toContain("curinga");
    expect(bad(GOOD_META.replace("script-src 'self'", "script-src 'self' https://cdn.exemplo.example"))).toContain("script-src");
    expect(bad(GOOD_META.replace("script-src 'self'", "script-src 'self' data:"))).toContain("data:");
    expect(bad(GOOD_META.replace("img-src 'self' data:", "img-src 'self' data: https://terceiro.example"))).toContain("img-src");
    expect(bad(GOOD_META.replace("frame-src 'none'", "frame-src https://www.google.com"))).toContain("frame-src");
  });

  test("política efetiva: diretiva alvo ausente ou desconhecida reprova", () => {
    const bad = (meta: string) => checkSecurityHeaders(GOOD, { metaCsp: meta, requireMetaCsp: true }).join("|");
    expect(bad(GOOD_META.replace("default-src 'self';", ""))).toContain("sem default-src");
    expect(bad(GOOD_META.replace("font-src 'self';", ""))).toContain("sem font-src");
    expect(bad(`${GOOD_META} report-uri /csp`)).toContain("não prevista: report-uri");
  });

  test("página estática sem a CSP em <meta> reprova; a 404 sem HTML não exige", () => {
    expect(checkSecurityHeaders(GOOD, { metaCsp: null, requireMetaCsp: true }).join()).toContain("CSP em <meta>");
    expect(checkSecurityHeaders(GOOD, { metaCsp: null, requireMetaCsp: false })).toEqual([]);
  });

  test("aceita CSP completa no cabeçalho e reprova diretivas duplicadas", () => {
    const full = headersWith({ "content-security-policy": GOOD["content-security-policy"] + "; " + GOOD_META });
    expect(checkSecurityHeaders(full, { metaCsp: null, requireMetaCsp: true })).toEqual([]);
    const repeated = GOOD_META + ";default-src 'self'";
    expect(checkSecurityHeaders(GOOD, { metaCsp: repeated, requireMetaCsp: true }).join()).toContain("repetida");
  });
});

test.describe("Origem testada", () => {
  test("aceita o preview do projeto e a produção informada", () => {
    expect(isTrustedOrigin("https://oticas-avam-site-git-qa-ci-pipeline-telles-tec.vercel.app")).toBe(true);
    expect(isTrustedOrigin("https://oticas-avam-site-abc123-telles-tec.vercel.app/")).toBe(true);
    expect(isTrustedOrigin("https://www.avam.example/", "https://www.avam.example")).toBe(true);
  });

  test("rejeita outro projeto, outro domínio, http, porta e lixo", () => {
    for (const url of [
      "https://outro-projeto.vercel.app",
      "https://oticas-avam-site.vercel.app.evil.example",
      "https://evil.example/oticas-avam-site.vercel.app",
      "http://oticas-avam-site-git-x-telles-tec.vercel.app",
      "https://oticas-avam-site-git-x-telles-tec.vercel.app:8443",
      "https://oticas-avam-site@evil.example",
      "https://www.avam.example",
      "não é url",
      "",
    ]) {
      expect(isTrustedOrigin(url), url).toBe(false);
    }
  });
});
