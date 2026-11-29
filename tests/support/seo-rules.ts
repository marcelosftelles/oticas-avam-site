import { gunzipSync } from "node:zlib";

/** Regras puras de SEO, separadas para serem testadas com casos bons e ruins. */

/**
 * True se `candidate` é uma URL absoluta com a MESMA origem (esquema, host e porta) de `site`.
 * Comparar por `startsWith` aceitaria `https://avam.example.outro.example/`.
 */
export function isSameOrigin(candidate: string, site: string): boolean {
  try {
    return new URL(candidate).origin === new URL(site).origin;
  } catch {
    return false;
  }
}

/** Todas as linhas `Sitemap:` do robots.txt. */
export function declaredSitemaps(robotsTxt: string): string[] {
  return [...robotsTxt.matchAll(/^\s*sitemap:\s*(\S+)/gim)].map((match) => match[1]);
}

/** True se o robots.txt bloqueia o site inteiro (`Disallow: /` ou `/*`) para `User-agent: *`. */
export function blocksEverything(robotsTxt: string): boolean {
  let applies = false;
  let previousWasAgent = false;
  for (const rawLine of robotsTxt.split(/\r?\n/)) {
    const line = rawLine.replace(/#.*/, "").trim();
    if (!line) continue;
    const [rawKey, ...rest] = line.split(":");
    const key = rawKey.trim().toLowerCase();
    const value = rest.join(":").trim();
    if (key === "user-agent") {
      applies = previousWasAgent ? applies || value === "*" : value === "*";
      previousWasAgent = true;
      continue;
    }
    previousWasAgent = false;
    if (applies && key === "disallow" && (value === "/" || value === "/*")) return true;
  }
  return false;
}

// ---------- Sitemap ----------

export interface ParsedSitemap {
  /** `index` = `<sitemapindex>`; `urlset` = `<urlset>`; `unknown` = nenhum dos dois. */
  kind: "index" | "urlset" | "unknown";
  /** `<loc>` de cada `<sitemap>` (índice) ou de cada `<url>` (urlset), em qualquer extensão. */
  locs: string[];
  /** Entradas `<sitemap>`/`<url>` sem `<loc>`. */
  entriesWithoutLoc: number;
  /** `<loc>` que não está dentro de `<sitemap>` nem de `<url>`. */
  strayLocs: number;
}

function decodeXml(text: string): string {
  const cdata = text.match(/^<!\[CDATA\[([\s\S]*?)\]\]>$/);
  const raw = (cdata ? cdata[1] : text).trim();
  return raw
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&");
}

/**
 * Lê um sitemap pela ESTRUTURA do XML: num `<sitemapindex>` cada `<sitemap>` é um filho,
 * qualquer que seja a extensão (`.xml`, `.xml.gz`, sem extensão). Não decide por sufixo.
 */
export function parseSitemap(xml: string): ParsedSitemap {
  const clean = xml.replace(/<!--[\s\S]*?-->/g, "");
  const isIndex = /<(?:[\w-]+:)?sitemapindex[\s>]/i.test(clean);
  const isUrlset = /<(?:[\w-]+:)?urlset[\s>]/i.test(clean);
  const kind = isIndex ? "index" : isUrlset ? "urlset" : "unknown";
  const entryTag = isIndex ? "sitemap" : "url";

  const entries = [...clean.matchAll(new RegExp(`<${entryTag}[\\s>]([\\s\\S]*?)</${entryTag}>`, "gi"))];
  const locs: string[] = [];
  let entriesWithoutLoc = 0;
  let locsInsideEntries = 0;
  for (const entry of entries) {
    const loc = entry[1].match(/<loc>([\s\S]*?)<\/loc>/i);
    if (loc) locsInsideEntries += 1;
    if (loc && decodeXml(loc[1]) !== "") locs.push(decodeXml(loc[1]));
    else entriesWithoutLoc += 1;
  }

  const allLocs = [...clean.matchAll(/<loc>[\s\S]*?<\/loc>/gi)].length;
  const strayLocs = Math.max(0, allLocs - locsInsideEntries);
  return { kind, locs, entriesWithoutLoc, strayLocs };
}

/** Texto de uma resposta de sitemap, descompactando `.gz` (pela assinatura, não pelo nome). */
export function decodeSitemapBody(body: Buffer): string {
  const isGzip = body.length > 2 && body[0] === 0x1f && body[1] === 0x8b;
  return (isGzip ? gunzipSync(body) : body).toString("utf8");
}

export interface SitemapWalk {
  /** `<loc>` de páginas encontrados em todos os níveis. */
  pageUrls: string[];
  /** Tudo que reprova: origem errada, XML estranho, erro ao baixar, profundidade, ciclo. */
  problems: string[];
}

/**
 * Percorre os sitemaps a partir das linhas `Sitemap:` do robots.txt. A origem de TODA URL
 * (raiz, filho de qualquer extensão, filho de filho, página) é conferida ANTES de buscar.
 * `fetchDocument` devolve o texto do sitemap ou lança erro.
 */
export async function walkSitemaps(
  roots: string[],
  site: string,
  fetchDocument: (url: string) => Promise<string>,
  maxDepth = 3,
): Promise<SitemapWalk> {
  const pageUrls: string[] = [];
  const problems: string[] = [];
  const visited = new Set<string>();

  async function visit(url: string, depth: number, origin: string): Promise<void> {
    if (!isSameOrigin(url, site)) {
      problems.push(`sitemap fora do domínio do site (${origin}): ${url}`);
      return;
    }
    if (visited.has(url)) {
      problems.push(`sitemap repetido ou em ciclo: ${url}`);
      return;
    }
    visited.add(url);

    let parsed: ParsedSitemap;
    try {
      parsed = parseSitemap(await fetchDocument(url));
    } catch (error) {
      problems.push(`sitemap ${url}: ${(error as Error).message}`);
      return;
    }

    if (parsed.kind === "unknown") problems.push(`sitemap ${url}: raiz não é <sitemapindex> nem <urlset>`);
    if (parsed.entriesWithoutLoc > 0) problems.push(`sitemap ${url}: ${parsed.entriesWithoutLoc} entrada(s) sem <loc>`);
    if (parsed.strayLocs > 0) problems.push(`sitemap ${url}: ${parsed.strayLocs} <loc> fora de <sitemap>/<url>`);

    if (parsed.kind === "index") {
      if (depth >= maxDepth) {
        problems.push(`sitemap ${url}: índices aninhados além de ${maxDepth} níveis`);
        return;
      }
      for (const child of parsed.locs) await visit(child, depth + 1, `filho de ${url}`);
    } else if (parsed.kind === "urlset") {
      for (const page of parsed.locs) {
        if (isSameOrigin(page, site)) pageUrls.push(new URL(page).href);
        else problems.push(`URL de página fora do domínio do site em ${url}: ${page}`);
      }
    }
  }

  for (const root of roots) await visit(root, 1, "robots.txt");
  return { pageUrls, problems };
}
