import { expect, test } from "@playwright/test";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { gzipSync } from "node:zlib";
import {
  blocksEverything,
  declaredSitemaps,
  decodeSitemapBody,
  isSameOrigin,
  parseSitemap,
  walkSitemaps,
} from "../support/seo-rules";
import { expectedCanonical, resolveSiteUrl } from "../support/site-url";

// Testes das próprias regras do gate: o caso ruim precisa ser reconhecido como ruim.
// Rodam sempre, sem navegador e sem páginas (projeto `unit`).

const SITE = "https://www.avam.example";

test.describe("Origem do sitemap", () => {
  test("aceita o sitemap do próprio domínio", () => {
    expect(isSameOrigin(`${SITE}/sitemap-index.xml`, SITE)).toBe(true);
    expect(isSameOrigin(`${SITE}/sitemap.xml?x=1`, `${SITE}/`)).toBe(true);
    expect(isSameOrigin("HTTPS://WWW.AVAM.EXAMPLE:443/s.xml", SITE)).toBe(true);
  });

  test("rejeita host que só COMEÇA igual ao do site", () => {
    expect(isSameOrigin("https://www.avam.example.other.example/sitemap.xml", SITE)).toBe(false);
  });

  test("rejeita outro domínio, www/sem www, esquema, porta, usuário@host e URL relativa", () => {
    expect(isSameOrigin("https://evil.example/sitemap.xml", SITE)).toBe(false);
    expect(isSameOrigin("https://evil.example/?u=https://www.avam.example", SITE)).toBe(false);
    expect(isSameOrigin("https://avam.example/sitemap.xml", SITE)).toBe(false);
    expect(isSameOrigin("http://www.avam.example/sitemap.xml", SITE)).toBe(false);
    expect(isSameOrigin("https://www.avam.example:8443/sitemap.xml", SITE)).toBe(false);
    expect(isSameOrigin("https://www.avam.example@evil.example/sitemap.xml", SITE)).toBe(false);
    expect(isSameOrigin("//evil.example/sitemap.xml", SITE)).toBe(false);
    expect(isSameOrigin("/sitemap.xml", SITE)).toBe(false);
    expect(isSameOrigin("www.avam.example/sitemap.xml", SITE)).toBe(false);
    expect(isSameOrigin("", SITE)).toBe(false);
  });
});

test.describe("robots.txt", () => {
  test("lê todas as linhas Sitemap:, com comentário e espaços", () => {
    const robots =
      "User-agent: *\\nAllow: /\\n  Sitemap: https://a.example/s.xml # principal\\nSITEMAP:https://b.example/t.xml.gz\\r\\n"
        .replace(/\\n/g, "\n")
        .replace(/\\r/g, "\r");
    expect(declaredSitemaps(robots)).toEqual(["https://a.example/s.xml", "https://b.example/t.xml.gz"]);
    expect(declaredSitemaps("User-agent: *\nAllow: /\n")).toEqual([]);
    expect(declaredSitemaps("Sitemap:\n")).toEqual([]);
  });

  test("Sitemap: relativo é lido como declarado (e reprovado pela origem)", () => {
    const declared = declaredSitemaps("Sitemap: /sitemap.xml\n");
    expect(declared).toEqual(["/sitemap.xml"]);
    expect(isSameOrigin(declared[0], SITE)).toBe(false);
  });

  test("reconhece bloqueio total para todos os robôs", () => {
    expect(blocksEverything("User-agent: *\nDisallow: /\n")).toBe(true);
    expect(blocksEverything("User-agent: *\nDisallow: /*\n")).toBe(true);
    expect(blocksEverything("USER-AGENT:*\nDISALLOW:/\n")).toBe(true);
    expect(blocksEverything("User-agent: Googlebot\nUser-agent: *\nDisallow: /\n")).toBe(true);
  });

  test("não confunde com bloqueios parciais ou de outro robô", () => {
    expect(blocksEverything("User-agent: *\nAllow: /\n")).toBe(false);
    expect(blocksEverything("User-agent: *\nDisallow: /privado/\n")).toBe(false);
    expect(blocksEverything("User-agent: *\nDisallow:\n")).toBe(false);
    expect(blocksEverything("User-agent: BadBot\nDisallow: /\n\nUser-agent: *\nAllow: /\n")).toBe(false);
  });
});

const urlset = (...locs: string[]) =>
  `<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${locs
    .map((loc) => `<url><loc>${loc}</loc></url>`)
    .join("")}</urlset>`;
const sitemapIndex = (...locs: string[]) =>
  `<?xml version="1.0"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${locs
    .map((loc) => `<sitemap><loc>${loc}</loc></sitemap>`)
    .join("")}</sitemapindex>`;

/** Servidor de mentira: devolve o XML de cada URL e anota o que foi buscado. */
function fakeFetch(documents: Record<string, string>) {
  const fetched: string[] = [];
  const fetchDocument = async (url: string) => {
    fetched.push(url);
    if (!(url in documents)) throw new Error("respondeu 404");
    return documents[url];
  };
  return { fetched, fetchDocument };
}

test.describe("Leitura do sitemap pela estrutura do XML", () => {
  test("índice: todo <sitemap> é filho, qualquer que seja a extensão", () => {
    const parsed = parseSitemap(
      sitemapIndex(`${SITE}/a.xml`, "https://other.example/b.xml.gz", "https://other.example/sitemap?p=1", "/c.xml"),
    );
    expect(parsed.kind).toBe("index");
    expect(parsed.locs).toEqual([
      `${SITE}/a.xml`,
      "https://other.example/b.xml.gz",
      "https://other.example/sitemap?p=1",
      "/c.xml",
    ]);
  });

  test("entende entidades XML, CDATA, comentários e prefixo de namespace", () => {
    const parsed = parseSitemap(
      `<!-- <loc>https://comentado.example/</loc> --><sm:urlset xmlns:sm="x"><url><loc><![CDATA[${SITE}/a?x=1&y=2]]></loc></url><url><loc>${SITE}/b?x=1&amp;y=2</loc></url></sm:urlset>`,
    );
    expect(parsed.kind).toBe("urlset");
    expect(parsed.locs).toEqual([`${SITE}/a?x=1&y=2`, `${SITE}/b?x=1&y=2`]);
    expect(parsed.strayLocs).toBe(0);
  });

  test("conta entradas sem <loc> e <loc> solto", () => {
    const parsed = parseSitemap(
      `<urlset><url></url><url><loc></loc></url><url><loc>${SITE}/</loc></url><loc>https://solto.example/</loc></urlset>`,
    );
    expect(parsed.entriesWithoutLoc).toBe(2);
    expect(parsed.strayLocs).toBe(1);
  });

  test("gunzip pela assinatura do arquivo, não pelo nome", () => {
    const xml = urlset(`${SITE}/`);
    expect(decodeSitemapBody(gzipSync(Buffer.from(xml)))).toBe(xml);
    expect(decodeSitemapBody(Buffer.from(xml))).toBe(xml);
  });
});

test.describe("Percurso dos sitemaps: origem de TODO filho, em qualquer nível", () => {
  test("caso bom: índice com filhos do próprio domínio lista as páginas", async () => {
    const { fetchDocument } = fakeFetch({
      [`${SITE}/index.xml`]: sitemapIndex(`${SITE}/a.xml`, `${SITE}/b.xml.gz`),
      [`${SITE}/a.xml`]: urlset(`${SITE}/`),
      [`${SITE}/b.xml.gz`]: urlset(`${SITE}/outra/`),
    });
    const walk = await walkSitemaps([`${SITE}/index.xml`], SITE, fetchDocument);
    expect(walk.problems).toEqual([]);
    expect(walk.pageUrls).toEqual([`${SITE}/`, `${SITE}/outra/`]);
  });

  test("filho .xml.gz de OUTRO domínio reprova e nem é baixado (caso do SEO)", async () => {
    const { fetched, fetchDocument } = fakeFetch({
      [`${SITE}/index.xml`]: sitemapIndex(`${SITE}/valid.xml`, "https://other.example/foreign.xml.gz"),
      [`${SITE}/valid.xml`]: urlset(`${SITE}/`, `${SITE}/outra/`),
    });
    const walk = await walkSitemaps([`${SITE}/index.xml`], SITE, fetchDocument);
    expect(walk.problems.join("\n")).toContain("https://other.example/foreign.xml.gz");
    expect(fetched).not.toContain("https://other.example/foreign.xml.gz");
  });

  test("filho sem extensão, com query ou relativo reprova", async () => {
    for (const child of ["https://other.example/sitemap?p=1", "https://other.example/s.txt", "/relativo.xml", "relativo.xml"]) {
      const { fetchDocument } = fakeFetch({ [`${SITE}/index.xml`]: sitemapIndex(child) });
      const walk = await walkSitemaps([`${SITE}/index.xml`], SITE, fetchDocument);
      expect(walk.problems.length, `filho ${child}`).toBeGreaterThan(0);
    }
  });

  test("sitemap aninhado: neto de outro domínio reprova", async () => {
    const { fetched, fetchDocument } = fakeFetch({
      [`${SITE}/index.xml`]: sitemapIndex(`${SITE}/meio.xml`),
      [`${SITE}/meio.xml`]: sitemapIndex(`${SITE}/ok.xml`, "https://other.example/neto.xml.gz"),
      [`${SITE}/ok.xml`]: urlset(`${SITE}/`),
    });
    const walk = await walkSitemaps([`${SITE}/index.xml`], SITE, fetchDocument);
    expect(walk.problems.join("\n")).toContain("https://other.example/neto.xml.gz");
    expect(fetched).not.toContain("https://other.example/neto.xml.gz");
  });

  test("sitemap aninhado do próprio domínio é percorrido, até 3 níveis", async () => {
    const { fetchDocument } = fakeFetch({
      [`${SITE}/1.xml`]: sitemapIndex(`${SITE}/2.xml`),
      [`${SITE}/2.xml`]: sitemapIndex(`${SITE}/3.xml`),
      [`${SITE}/3.xml`]: urlset(`${SITE}/fundo/`),
    });
    const walk = await walkSitemaps([`${SITE}/1.xml`], SITE, fetchDocument);
    expect(walk.problems).toEqual([]);
    expect(walk.pageUrls).toEqual([`${SITE}/fundo/`]);
  });

  test("aninhamento além do limite e ciclo reprovam", async () => {
    const deep = fakeFetch({
      [`${SITE}/1.xml`]: sitemapIndex(`${SITE}/2.xml`),
      [`${SITE}/2.xml`]: sitemapIndex(`${SITE}/3.xml`),
      [`${SITE}/3.xml`]: sitemapIndex(`${SITE}/4.xml`),
      [`${SITE}/4.xml`]: urlset(`${SITE}/`),
    });
    expect((await walkSitemaps([`${SITE}/1.xml`], SITE, deep.fetchDocument)).problems.join("\n")).toContain("aninhados");

    const cycle = fakeFetch({
      [`${SITE}/a.xml`]: sitemapIndex(`${SITE}/b.xml`),
      [`${SITE}/b.xml`]: sitemapIndex(`${SITE}/a.xml`),
    });
    expect((await walkSitemaps([`${SITE}/a.xml`], SITE, cycle.fetchDocument)).problems.join("\n")).toContain("ciclo");
  });

  test("URL de página de outro domínio dentro do urlset reprova", async () => {
    const { fetchDocument } = fakeFetch({
      [`${SITE}/s.xml`]: urlset(`${SITE}/`, "https://other.example/", "/relativa/"),
    });
    const walk = await walkSitemaps([`${SITE}/s.xml`], SITE, fetchDocument);
    expect(walk.problems.join("\n")).toContain("https://other.example/");
    expect(walk.problems.join("\n")).toContain("/relativa/");
  });

  test("raiz declarada em outro domínio reprova sem baixar", async () => {
    const { fetched, fetchDocument } = fakeFetch({ [`${SITE}/s.xml`]: urlset(`${SITE}/`) });
    const walk = await walkSitemaps(["https://www.avam.example.other.example/s.xml"], SITE, fetchDocument);
    expect(walk.problems.length).toBe(1);
    expect(fetched).toEqual([]);
  });

  test("erro ao baixar e XML que não é sitemap reprovam", async () => {
    const missing = await walkSitemaps([`${SITE}/nao-existe.xml`], SITE, fakeFetch({}).fetchDocument);
    expect(missing.problems.join("\n")).toContain("404");
    const html = await walkSitemaps([`${SITE}/s.xml`], SITE, fakeFetch({ [`${SITE}/s.xml`]: "<html></html>" }).fetchDocument);
    expect(html.problems.join("\n")).toContain("raiz não é");
  });
});

test.describe("Canonical esperada", () => {
  test("é o `site` mais o caminho, com a barra final da página", () => {
    expect(expectedCanonical(SITE, "/")).toBe(`${SITE}/`);
    expect(expectedCanonical(SITE, "/sobre/")).toBe(`${SITE}/sobre/`);
    expect(expectedCanonical(SITE, "/sobre")).not.toBe(`${SITE}/sobre/`);
  });
});

test.describe("Resolução do `site` pelo objeto de configuração carregado", () => {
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
  const ENV = "process.env.AVAM_TESTE_SITE";

  test("formas válidas com valor preenchido são resolvidas (não pulam)", async () => {
    const shapes: Record<string, string> = {
      "literal.mjs": `export default { site: "https://www.avam.example" };`,
      "env.mjs": `export default { site: ${ENV} };`,
      "shorthand.mjs": `const site = ${ENV}; export default { site };`,
      "chave-com-aspas.mjs": `export default { "site": ${ENV} };`,
      "chave-computada.mjs": `export default { ["si" + "te"]: ${ENV} };`,
      "spread.mjs": `const base = { site: ${ENV} }; export default { output: "static", ...base };`,
      "objeto-url.mjs": `export default { site: new URL(${ENV}) };`,
      "funcao.mjs": `export default () => ({ site: ${ENV} });`,
      "funcao-assincrona.mjs": `export default async () => ({ site: ${ENV} });`,
      "template.mjs": `export default { site: \`\${${ENV}}\` };`,
    };
    for (const [name, body] of Object.entries(shapes)) {
      const resolved = await withEnv("https://www.avam.example", () => resolveSiteUrl(write(name, body)));
      expect(resolved, name).toBe("https://www.avam.example/");
    }
  });

  test("chave `site` com valor ausente REPROVA em todas as formas, nunca pula", async () => {
    const shapes: Record<string, string> = {
      "env.mjs": `export default { site: ${ENV} };`,
      "shorthand.mjs": `const site = ${ENV}; export default { site };`,
      "explicito-undefined.mjs": `export default { site: undefined };`,
      "nulo.mjs": `export default { site: null };`,
      "vazio.mjs": `export default { site: "" };`,
      "chave-com-aspas.mjs": `export default { "site": ${ENV} };`,
      "spread.mjs": `const base = { site: ${ENV} }; export default { ...base };`,
      "funcao.mjs": `export default () => ({ site: ${ENV} });`,
      "funcao-assincrona.mjs": `export default async () => ({ site: ${ENV} });`,
    };
    for (const [name, body] of Object.entries(shapes)) {
      for (const value of [undefined, ""]) {
        if (/undefined|null|vazio/.test(name) && value === "") continue;
        await expect(
          withEnv(value, () => resolveSiteUrl(write(name, body))),
          `${name} com variável ${JSON.stringify(value)}`,
        ).rejects.toThrow(/valor efetivo está vazio/);
      }
    }
  });

  test("valor que não é URL http(s) reprova", async () => {
    for (const [name, value] of Object.entries({
      "sem-esquema.mjs": `"avam.example"`,
      "ftp.mjs": `"ftp://avam.example"`,
      "numero.mjs": `42`,
    })) {
      await expect(resolveSiteUrl(write(name, `export default { site: ${value} };`)), name).rejects.toThrow(
        /não é uma URL http/,
      );
    }
  });

  test("configuração que existe e não carrega reprova, com ou sem `site` no texto", async () => {
    await expect(
      resolveSiteUrl(write("quebrada-com-site.mjs", `import "pacote-que-nao-existe-avam"; export default { site: "https://a.example" };`)),
    ).rejects.toThrow(/Não foi possível carregar/);
    await expect(
      resolveSiteUrl(write("quebrada-sem-site.mjs", `import "pacote-que-nao-existe-avam"; export default { output: "static" };`)),
    ).rejects.toThrow(/Não foi possível carregar/);
    await expect(resolveSiteUrl(write("erro-de-sintaxe.mjs", `export default { site: ;`))).rejects.toThrow(
      /Não foi possível carregar/,
    );
  });

  test("configuração sem export default reprova", async () => {
    await expect(resolveSiteUrl(write("sem-default.mjs", `export const x = 1;`))).rejects.toThrow(/export default/);
  });

  test("domínio realmente pendente (sem a chave `site`) devolve null, para pular com aviso", async () => {
    expect(await resolveSiteUrl(write("sem-site.mjs", `export default { output: "static" };`))).toBeNull();
    expect(await resolveSiteUrl(write("objeto-vazio.mjs", `export default {};`))).toBeNull();
    expect(await resolveSiteUrl(path.join(dir, "nao-existe.mjs"))).toBeNull();
    expect(await resolveSiteUrl(null)).toBeNull();
  });

  test("`site:` em comentário ou em objeto aninhado não conta como chave `site`", async () => {
    const comentario = write(
      "comentario.mjs",
      `// site: "https://nao-conta.example"\n/* site: "https://nao-conta.example" */\nexport default { output: "static" };`,
    );
    expect(await resolveSiteUrl(comentario)).toBeNull();
    expect(await resolveSiteUrl(write("aninhado.mjs", `export default { vite: { site: "x" } };`))).toBeNull();
  });
});
