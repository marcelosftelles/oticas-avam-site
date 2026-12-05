// Descobre o preview da Vercel do commit do PR, pela API do GitHub (só leitura).
//
// Fontes (ambas escritas pelo app da Vercel, não pelo PR):
//  - status de commit "Vercel": diz se o deploy DESTE commit terminou (success/pending/failure);
//  - check run do app `vercel`: o resumo traz o link do alias do preview (…vercel.app).
// O host é validado (`isTrustedOrigin`) antes de qualquer teste ser apontado para ele.
//
// Uso no CI: node tests/support/preview.ts   (GITHUB_TOKEN, REPO, SHA; escreve `url=` em $GITHUB_OUTPUT)

import { appendFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { isTrustedOrigin } from "./headers-rules.ts";

export interface CombinedStatus {
  statuses: { context: string; state: string }[];
}
export interface CheckRuns {
  check_runs: { app?: { slug?: string } | null; output?: { summary?: string | null } | null }[];
}
export type PreviewResult =
  | { state: "pending"; reason: string }
  | { state: "failure"; reason: string }
  | { state: "success"; url: string };

export function resolvePreview(status: CombinedStatus, checkRuns: CheckRuns): PreviewResult {
  const vercel = status.statuses.find((entry) => entry.context === "Vercel");
  if (!vercel) return { state: "pending", reason: 'status "Vercel" ainda não apareceu neste commit' };
  if (vercel.state === "pending") return { state: "pending", reason: "deploy da Vercel em andamento" };
  if (vercel.state !== "success") return { state: "failure", reason: `deploy da Vercel terminou como ${vercel.state}` };

  const summary = checkRuns.check_runs
    .filter((run) => run.app?.slug === "vercel")
    .map((run) => run.output?.summary ?? "")
    .join("\n");
  const host = summary.match(/vercel\.live\/open-feedback\/([a-z0-9.-]+\.vercel\.app)/i)?.[1]?.toLowerCase();
  if (!host) return { state: "pending", reason: "link do preview ainda não está no check do app da Vercel" };

  const url = `https://${host}`;
  if (!isTrustedOrigin(url)) return { state: "failure", reason: `host do preview fora do padrão do projeto: ${host}` };
  return { state: "success", url };
}

async function getJson<T>(url: string, token: string): Promise<T> {
  const response = await fetch(url, {
    headers: { Accept: "application/vnd.github+json", Authorization: `Bearer ${token}`, "X-GitHub-Api-Version": "2022-11-28" },
  });
  if (!response.ok) throw new Error(`GitHub API respondeu ${response.status} em ${new URL(url).pathname}`);
  return (await response.json()) as T;
}

async function main(): Promise<number> {
  const { GITHUB_TOKEN: token, REPO: repo, SHA: sha } = process.env;
  const timeoutMinutes = Number(process.env.PREVIEW_TIMEOUT_MINUTES ?? "10");
  if (!token || !repo || !sha) {
    console.log("::error::Faltam GITHUB_TOKEN, REPO ou SHA.");
    return 2;
  }

  const deadline = Date.now() + timeoutMinutes * 60_000;
  let last = "";
  while (Date.now() < deadline) {
    try {
      const base = `https://api.github.com/repos/${repo}/commits/${sha}`;
      const result = resolvePreview(await getJson<CombinedStatus>(`${base}/status`, token), await getJson<CheckRuns>(`${base}/check-runs`, token));
      if (result.state === "success") {
        console.log(`Preview do commit ${sha.slice(0, 7)}: ${result.url}`);
        if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `url=${result.url}\n`);
        return 0;
      }
      if (result.state === "failure") {
        console.log(`::error::Preview da Vercel indisponível: ${result.reason}.`);
        return 1;
      }
      if (result.reason !== last) console.log(`Aguardando o preview: ${result.reason}...`);
      last = result.reason;
    } catch (error) {
      console.log(`Falha ao consultar a API (tentando de novo): ${(error as Error).message}`);
    }
    await new Promise((resolve) => setTimeout(resolve, 10_000));
  }
  console.log(`::error::O preview da Vercel não ficou pronto em ${timeoutMinutes} min (${last}). Sem preview, os cabeçalhos não foram verificados.`);
  return 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  process.exit(await main());
}
