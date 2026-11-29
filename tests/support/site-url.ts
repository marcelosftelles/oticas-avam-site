import { existsSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { repoRoot } from "./site";

export const NO_SITE_REASON =
  "PENDENTE: `site` não definido em astro.config.* (domínio do Celo). Canonical, og:url, robots.txt e sitemap NÃO foram avaliados.";

/** Nomes de configuração que o Astro aceita. */
const CONFIG_NAMES = ["astro.config.mjs", "astro.config.js", "astro.config.ts", "astro.config.mts", "astro.config.cjs"];

let importCounter = 0;

function findConfig(): string | null {
  const found = CONFIG_NAMES.map((name) => path.join(repoRoot, name)).filter((file) => existsSync(file));
  if (found.length > 1) {
    throw new Error(`Mais de uma configuração do Astro encontrada: ${found.map((f) => path.basename(f)).join(", ")}.`);
  }
  return found[0] ?? null;
}

/**
 * Resolve o `site` EFETIVO da configuração do Astro, pelo OBJETO carregado (não por texto):
 * assim vale `site: process.env.SITE_URL`, `const site = ...; export default { site }`,
 * spread, aspas na chave, config como função, e qualquer outra forma de declarar.
 *
 * - Sem arquivo de configuração, ou objeto SEM a chave `site`: devolve `null` (domínio
 *   PENDENTE; os testes ficam pulados com aviso).
 * - Chave `site` presente (mesmo com valor `undefined`, `null` ou vazio), valor que não é
 *   URL http(s), ou configuração que existe e não carrega: LANÇA ERRO. Reprova, nunca pula.
 */
export async function resolveSiteUrl(configPath: string | null = findConfig()): Promise<string | null> {
  if (configPath === null || !existsSync(configPath)) return null;

  let config: unknown;
  try {
    // O sufixo evita o cache de módulos quando a variável de ambiente muda.
    const loaded = (await import(`${pathToFileURL(configPath).href}?v=${importCounter++}`)) as { default?: unknown };
    config = loaded.default;
    if (typeof config === "function") config = await (config as () => unknown)();
  } catch (error) {
    throw new Error(
      `Não foi possível carregar ${path.basename(configPath)} para resolver o \`site\` ` +
        `(rode \`npm ci\` na raiz antes dos testes): ${(error as Error).message}`,
    );
  }

  if (typeof config !== "object" || config === null) {
    throw new Error(`${path.basename(configPath)} não exporta um objeto de configuração por padrão (export default).`);
  }
  if (!Object.hasOwn(config, "site")) return null;

  const value = (config as { site?: unknown }).site;
  if (value === undefined || value === null || value === "") {
    throw new Error(
      "A configuração tem a chave `site`, mas o valor efetivo está vazio. Se ele vem de variável " +
        "de ambiente (ex.: SITE_URL), defina-a no ambiente dos testes (`env:` do qa.yml).",
    );
  }
  try {
    const parsed = new URL(String(value));
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") throw new Error("protocolo");
    return parsed.href;
  } catch {
    throw new Error(`O valor efetivo de \`site\` não é uma URL http(s) válida: ${String(value)}`);
  }
}

/** URL canônica esperada de uma página: `site` + caminho. */
export function expectedCanonical(site: string, urlPath: string): string {
  return new URL(urlPath, site).href;
}
