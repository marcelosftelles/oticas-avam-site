import { expect, test } from "@playwright/test";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { blocksEverything, declaredSitemaps, isSameOrigin, sitemapLocs } from "../support/seo-rules";
import { expectedCanonical, resolveSiteUrl } from "../support/site-url";

// Testes das próprias regras do gate: o caso ruim precisa ser reconhecido como ruim.
// Rodam sempre, sem navegador e sem páginas (projeto `unit`).

const SITE = "https://www.avam.example";

test.describe("Sitemap: mesma origem do site", () => {
  test("aceita o sitemap do próprio domínio", () => {
    expect(isSameOrigin(`${SITE}/sitemap-index.xml`, SITE)).toBe(true);
    expect(isSameOrigin(`${SITE}/sitemap.xml?x=1`, `${SITE}/`)).toBe(true);
  });

  test("rejeita host que só COMEÇA igual ao do site (caso apontado pelo SEO)", () => {
    expect(isSameOrigin("https://www.avam.example.other.example/sitemap.xml", SITE)).toBe(false);
    expect(`https://www.avam.example.other.example/sitemap.xml`.startsWith(SITE)).toBe(true);
  });

  test("rejeita outro domínio, outro esquema, outra porta e URL relativa", () => {
    expect(isSameOrigin("https://evil.example/sitemap.xml", SITE)).toBe(false);
    expect(isSameOrigin("https://evil.example/?u=https://www.avam.example", SITE)).toBe(false);
    expect(isSameOrigin("http://www.avam.example/sitemap.xml", SITE)).toBe(false);
    expect(isSameOrigin("https://www.avam.example:8443/sitemap.xml", SITE)).toBe(false);
    expect(isSameOrigin("/sitemap.xml", SITE)).toBe(false);
    expect(isSameOrigin("www.avam.example/sitemap.xml", SITE)).toBe(false);
    expect(isSameOrigin("", SITE)).toBe(false);
  });
});

test.describe("robots.txt", () => {
  test("lê todas as linhas Sitemap:", () => {
    const robots = "User-agent: *\nAllow: /\nSitemap: https://a.example/s.xml\nsitemap: https://b.example/t.xml\n";
    expect(declaredSitemaps(robots)).toEqual(["https://a.example/s.xml", "https://b.example/t.xml"]);
    expect(declaredSitemaps("User-agent: *\nAllow: /\n")).toEqual([]);
  });

  test("reconhece Disallow: / para todos os robôs", () => {
    expect(blocksEverything("User-agent: *\nDisallow: /\n")).toBe(true);
    expect(blocksEverything("User-agent: Googlebot\nUser-agent: *\nDisallow: /\n")).toBe(true);
  });

  test("não confunde com bloqueios parciais ou de outro robô", () => {
    expect(blocksEverything("User-agent: *\nAllow: /\n")).toBe(false);
    expect(blocksEverything("User-agent: *\nDisallow: /privado/\n")).toBe(false);
    expect(blocksEverything("User-agent: BadBot\nDisallow: /\n\nUser-agent: *\nAllow: /\n")).toBe(false);
  });

  test("lê os endereços de um sitemap", () => {
    const xml = "<urlset><url><loc>https://a.example/</loc></url><url><loc> https://a.example/x/ </loc></url></urlset>";
    expect(sitemapLocs(xml)).toEqual(["https://a.example/", "https://a.example/x/"]);
  });
});

test.describe("Canonical esperada", () => {
  test("é o `site` mais o caminho, com a barra final da página", () => {
    expect(expectedCanonical(SITE, "/")).toBe(`${SITE}/`);
    expect(expectedCanonical(SITE, "/sobre/")).toBe(`${SITE}/sobre/`);
    expect(expectedCanonical(SITE, "/sobre")).not.toBe(`${SITE}/sobre/`);
  });
});

test.describe("Resolução do `site` pelo valor efetivo da configuração", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "avam-site-"));
  const write = (name: string, body: string) => {
    const file = path.join(dir, name);
    writeFileSync(file, body, "utf8");
    return file;
  };
  const withEnv = async <T>(value: string | undefined, run: () => Promise<T>) => {
    const previous = process.env.AVAM_TESTE_SITE;
    if (value === undefined) delete process.env.AVAM_TESTE_SITE;
    else process.env.AVAM_TESTE_SITE = value;
    try {
      return await run();
    } finally {
      if (previous === undefined) delete process.env.AVAM_TESTE_SITE;
      else process.env.AVAM_TESTE_SITE = previous;
    }
  };

  test("site literal", async () => {
    const file = write("literal.mjs", `export default { site: "https://www.avam.example" };`);
    expect(await resolveSiteUrl(file)).toBe("https://www.avam.example/");
  });

  test("site vindo de variável de ambiente PREENCHIDA é resolvido (não pula)", async () => {
    const file = write("env.mjs", `export default { site: process.env.AVAM_TESTE_SITE };`);
    expect(await withEnv("https://www.avam.example", () => resolveSiteUrl(file))).toBe(
      "https://www.avam.example/",
    );
  });

  test("site de variável de ambiente VAZIA reprova em vez de pular", async () => {
    const file = write("env-vazia.mjs", `export default { site: process.env.AVAM_TESTE_SITE };`);
    await expect(withEnv(undefined, () => resolveSiteUrl(file))).rejects.toThrow(/valor efetivo está vazio/);
    await expect(withEnv("", () => resolveSiteUrl(file))).rejects.toThrow(/valor efetivo está vazio/);
  });

  test("site inválido reprova", async () => {
    const file = write("invalido.mjs", `export default { site: "avam.example" };`);
    await expect(resolveSiteUrl(file)).rejects.toThrow(/não é uma URL http/);
  });

  test("configuração com `site` que não carrega reprova", async () => {
    const file = write("quebrada.mjs", `import "pacote-que-nao-existe-avam"; export default { site: "https://a.example" };`);
    await expect(resolveSiteUrl(file)).rejects.toThrow(/não foi possível carregá-la/);
  });

  test("domínio realmente pendente (sem a chave `site`) devolve null, para pular com aviso", async () => {
    expect(await resolveSiteUrl(write("sem-site.mjs", `export default { output: "static" };`))).toBeNull();
    expect(await resolveSiteUrl(path.join(dir, "nao-existe.mjs"))).toBeNull();
  });

  test("`site:` dentro de comentário não conta", async () => {
    const file = write(
      "comentario.mjs",
      `// site: "https://nao-conta.example"\n/* site: "https://nao-conta.example" */\nexport default { output: "static" };`,
    );
    expect(await resolveSiteUrl(file)).toBeNull();
  });
});
