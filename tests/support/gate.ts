// Decisão final do check "QA gate". Regra: tudo que é obrigatório precisa ter SUCEDIDO
// (nunca basta "não falhou") e o estado sem páginas só é aceito no pré-lançamento.
//
// Uso no CI: node tests/support/gate.ts  (lê as variáveis abaixo; anexa o resumo ao
// $GITHUB_STEP_SUMMARY e sai com 1 se reprovar).

import { appendFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

export interface GateInput {
  build: string;
  unit: string;
  e2e: string;
  lighthouse: string;
  preview: string;
  /** Saída "has_pages" do job de build: "true", "false" ou vazio (build falhou). */
  hasPages: string;
  preLaunch: boolean;
  isPullRequest: boolean;
}
export interface GateDecision {
  ok: boolean;
  errors: string[];
  warnings: string[];
}

export function decideGate(input: GateInput): GateDecision {
  const errors: string[] = [];
  const warnings: string[] = [];
  const need = (label: string, result: string) => {
    if (result !== "success") errors.push(`${label}: esperado success, obtido "${result || "(vazio)"}"`);
  };

  need("Build e auditoria", input.build);
  need("Testes das regras do gate", input.unit);
  if (input.isPullRequest) need("Cabeçalhos no preview da Vercel", input.preview);

  if (input.hasPages === "true") {
    need("Playwright (3 navegadores)", input.e2e);
    need("Lighthouse CI (mobile)", input.lighthouse);
  } else if (input.hasPages === "false") {
    if (input.preLaunch) {
      warnings.push("Sem páginas no build: Playwright, axe e Lighthouse NÃO foram avaliados (aceito só no pré-lançamento).");
    } else {
      errors.push("O build gerou 0 páginas fora do pré-lançamento: exige ao menos uma página e o sucesso de Playwright, axe e Lighthouse.");
    }
  } else if (input.build === "success") {
    errors.push("O job de build não informou se há páginas.");
  }

  return { ok: errors.length === 0, errors, warnings };
}

function main(): number {
  const env = process.env;
  const input: GateInput = {
    build: env.BUILD ?? "",
    unit: env.UNIT ?? "",
    e2e: env.E2E ?? "",
    lighthouse: env.LIGHTHOUSE ?? "",
    preview: env.PREVIEW ?? "",
    hasPages: env.HAS_PAGES ?? "",
    preLaunch: env.PRE_LAUNCH === "1",
    isPullRequest: env.EVENT_NAME === "pull_request",
  };
  const decision = decideGate(input);

  const summary = [
    "## QA gate",
    "",
    "| Etapa | Resultado |",
    "|---|---|",
    `| Build e auditoria | ${input.build} |`,
    `| Testes das regras do gate | ${input.unit} |`,
    `| Cabeçalhos no preview da Vercel | ${input.isPullRequest ? input.preview : "não se aplica (execução manual)"} |`,
    `| Playwright (3 navegadores, mobile e desktop) | ${input.e2e} |`,
    `| Lighthouse CI (mobile) | ${input.lighthouse} |`,
    "",
    `Páginas geradas pelo build: ${env.PAGE_COUNT || "?"}`,
    "",
  ];
  if (input.preLaunch) {
    summary.push(
      "> **Modo pré-lançamento:** o Lighthouse exclui só a auditoria `is-crawlable` (por causa do `noindex` temporário) e continua exigindo SEO = 100 no restante. Remover `PRE_LAUNCH` do workflow no lançamento.",
      "",
    );
  }
  for (const warning of decision.warnings) summary.push(`> **Atenção:** ${warning}`, "");
  for (const error of decision.errors) summary.push(`- **REPROVADO:** ${error}`);
  if (decision.ok && input.hasPages === "true") summary.push("**APROVADO nas etapas automáticas.** Teste exploratório e revisão visual seguem manuais.");

  if (env.GITHUB_STEP_SUMMARY) appendFileSync(env.GITHUB_STEP_SUMMARY, `${summary.join("\n")}\n`);
  else console.log(summary.join("\n"));

  for (const warning of decision.warnings) console.log(`::warning::${warning}`);
  for (const error of decision.errors) console.log(`::error::QA gate REPROVADO: ${error}`);
  return decision.ok ? 0 : 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  process.exit(main());
}
