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

/** True se o robots.txt bloqueia `/` para todos os robôs (`User-agent: *`). */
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
    if (applies && key === "disallow" && value === "/") return true;
  }
  return false;
}

/** Endereços `<loc>` de um XML de sitemap ou de índice de sitemaps. */
export function sitemapLocs(xml: string): string[] {
  return [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((match) => match[1]);
}
