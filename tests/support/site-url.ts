import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { repoRoot } from "./site";

export const NO_SITE_REASON =
  "PENDENTE: `site` não definido em astro.config.mjs (domínio do Celo). Canonical, og:url, robots.txt e sitemap NÃO foram avaliados.";

/** Remove comentários, para que um "site:" escrito num comentário não conte. */
function stripComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|\s)\/\/.*$/gm, "$1");
}

let importCounter = 0;

/**
 * Resolve o `site` EFETIVO da configuração do Astro: importa o `astro.config.mjs`
 * (assim `site: process.env.SITE_URL` vale o que a variável tiver agora, igual ao build).
 *
 * - Sem a chave `site` na configuração: devolve `null` (domínio PENDENTE; os testes
 *   ficam pulados com aviso).
 * - Com a chave `site`, mas sem conseguir resolver um valor (variável de ambiente
 *   vazia, config que não carrega, URL inválida): LANÇA ERRO. Domínio configurado e não
 *   resolvido reprova a pipeline, nunca vira skip.
 */
export async function resolveSiteUrl(
  configPath: string = path.join(repoRoot, "astro.config.mjs"),
): Promise<string | null> {
  if (!existsSync(configPath)) return null;
  const mentionsSite = /(^|[^\w.])site\s*:/.test(stripComments(readFileSync(configPath, "utf8")));

  let configured: unknown;
  try {
    // O sufixo evita o cache de módulos quando a variável de ambiente muda.
    const url = `${pathToFileURL(configPath).href}?v=${importCounter++}`;
    const loaded = (await import(url)) as { default?: { site?: unknown } };
    configured = loaded.default?.site;
  } catch (error) {
    if (!mentionsSite) return null;
    throw new Error(
      `A configuração define \`site\`, mas não foi possível carregá-la para resolver o valor ` +
        `(rode \`npm ci\` na raiz antes dos testes): ${(error as Error).message}`,
    );
  }

  if (configured === undefined || configured === null || configured === "") {
    if (!mentionsSite) return null;
    throw new Error(
      "A configuração define `site`, mas o valor efetivo está vazio. Se ele vem de variável " +
        "de ambiente (ex.: SITE_URL), defina-a no ambiente dos testes.",
    );
  }

  try {
    const parsed = new URL(String(configured));
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") throw new Error("protocolo");
    return parsed.href;
  } catch {
    throw new Error(`O valor efetivo de \`site\` não é uma URL http(s) válida: ${String(configured)}`);
  }
}

/** URL canônica esperada de uma página: `site` + caminho. */
export function expectedCanonical(site: string, urlPath: string): string {
  return new URL(urlPath, site).href;
}
