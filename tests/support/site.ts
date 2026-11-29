import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

/** Raiz do repositório (a pasta tests/ fica um nível abaixo). */
export const repoRoot = path.resolve(import.meta.dirname, "..", "..");
export const distDir = path.join(repoRoot, "dist");

/** URL base. No CI é o `astro preview`; no preview da Vercel vem de BASE_URL. */
export const baseURL = process.env.BASE_URL ?? "http://127.0.0.1:4321";
export const isRemote = Boolean(process.env.BASE_URL);

function walkHtml(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walkHtml(full);
    return entry.name.endsWith(".html") ? [full] : [];
  });
}

/** Converte `dist/sobre/index.html` em `/sobre/` e `dist/index.html` em `/`. */
function toUrlPath(file: string): string {
  const rel = path.relative(distDir, file).split(path.sep).join("/");
  if (rel === "index.html") return "/";
  if (rel.endsWith("/index.html")) return `/${rel.slice(0, -"index.html".length)}`;
  return `/${rel.slice(0, -".html".length)}`;
}

/**
 * Páginas descobertas no build (`dist/`), sem a 404. Nenhum teste assume uma
 * rota fixa: o que o Frontend criar entra sozinho na varredura.
 * Contra um preview remoto (sem `dist/`), testa só a home.
 */
export function discoverPages(): string[] {
  if (existsSync(distDir)) {
    return walkHtml(distDir)
      .map(toUrlPath)
      .filter((url) => url !== "/404" && url !== "/404/")
      .sort();
  }
  return isRemote ? ["/"] : [];
}

export const pages = discoverPages();
export const hasPages = pages.length > 0;

export const NO_PAGES_REASON =
  "PENDENTE: o build ainda gera 0 páginas. Este teste roda sozinho quando a primeira página existir em src/pages/.";

/** Lê um arquivo do repositório, ou `null` se não existir. */
export function readRepoFile(relative: string): string | null {
  const file = path.join(repoRoot, relative);
  return existsSync(file) ? readFileSync(file, "utf8") : null;
}

/**
 * Ativação automática por artefato: o teste só roda quando o dono entrega o
 * arquivo. O motivo do skip aparece no relatório e no resumo do CI.
 */
export const artifacts = {
  /** `site` definido em astro.config.* (domínio do Celo). */
  siteConfigured: /\bsite\s*:/.test(readRepoFile("astro.config.mjs") ?? ""),
  robots: existsSync(path.join(distDir, "robots.txt")),
  sitemap:
    existsSync(path.join(distDir, "sitemap-index.xml")) ||
    existsSync(path.join(distDir, "sitemap.xml")),
};
