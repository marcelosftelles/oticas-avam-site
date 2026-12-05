import { expect, test } from "@playwright/test";
import { decideGate, type GateInput } from "../support/gate";
import { resolvePreview } from "../support/preview";

// Regras do check final: obrigatório precisa ter SUCEDIDO; sem páginas só no pré-lançamento.

const BASE: GateInput = {
  build: "success",
  unit: "success",
  e2e: "success",
  lighthouse: "success",
  preview: "success",
  hasPages: "true",
  preLaunch: false,
  isPullRequest: true,
};
const gate = (changes: Partial<GateInput>) => decideGate({ ...BASE, ...changes });

test.describe("QA gate", () => {
  test("com páginas e tudo em success, aprova", () => {
    expect(gate({})).toEqual({ ok: true, errors: [], warnings: [] });
  });

  test("qualquer etapa obrigatória que não seja success reprova (failure, cancelled, skipped, vazio)", () => {
    for (const field of ["build", "unit", "e2e", "lighthouse", "preview"] as const) {
      for (const result of ["failure", "cancelled", "skipped", ""]) {
        expect(gate({ [field]: result }).ok, `${field}=${result || "(vazio)"}`).toBe(false);
      }
    }
  });

  test("sem páginas fora do pré-lançamento REPROVA, mesmo com todo o resto em success", () => {
    const decision = gate({ hasPages: "false", e2e: "skipped", lighthouse: "skipped", preLaunch: false });
    expect(decision.ok).toBe(false);
    expect(decision.errors.join()).toContain("0 páginas fora do pré-lançamento");
  });

  test("sem páginas no pré-lançamento passa, com aviso de que nada foi avaliado", () => {
    const decision = gate({ hasPages: "false", e2e: "skipped", lighthouse: "skipped", preLaunch: true });
    expect(decision.ok).toBe(true);
    expect(decision.warnings.join()).toContain("NÃO foram avaliados");
  });

  test("com páginas, Playwright ou Lighthouse pulados reprovam (não há verde por skip)", () => {
    expect(gate({ e2e: "skipped" }).ok).toBe(false);
    expect(gate({ lighthouse: "skipped" }).ok).toBe(false);
  });

  test("o preview só é exigido em pull_request", () => {
    expect(gate({ isPullRequest: false, preview: "skipped" }).ok).toBe(true);
    expect(gate({ isPullRequest: true, preview: "skipped" }).ok).toBe(false);
  });

  test("build que não informa has_pages reprova", () => {
    expect(gate({ hasPages: "" }).ok).toBe(false);
  });
});

const STATUS = (state: string) => ({ statuses: [{ context: "Vercel", state }, { context: "outro", state: "success" }] });
const RUNS = (summary: string, slug = "vercel") => ({ check_runs: [{ app: { slug }, output: { summary } }] });
const GOOD_SUMMARY =
  "💬 0 unresolved, 0 resolved. [Go to feedback](https://vercel.live/open-feedback/oticas-avam-site-git-qa-ci-pipeline-telles-tec.vercel.app?via=pr-comment-feedback-link)";

test.describe("Descoberta do preview da Vercel", () => {
  test("deploy pronto: devolve a URL do preview", () => {
    expect(resolvePreview(STATUS("success"), RUNS(GOOD_SUMMARY))).toEqual({
      state: "success",
      url: "https://oticas-avam-site-git-qa-ci-pipeline-telles-tec.vercel.app",
    });
  });

  test("deploy em andamento ou sem o status ainda: espera", () => {
    expect(resolvePreview(STATUS("pending"), RUNS(GOOD_SUMMARY)).state).toBe("pending");
    expect(resolvePreview({ statuses: [] }, RUNS(GOOD_SUMMARY)).state).toBe("pending");
    expect(resolvePreview(STATUS("success"), { check_runs: [] }).state).toBe("pending");
  });

  test("deploy que falhou reprova, sem esperar", () => {
    expect(resolvePreview(STATUS("failure"), RUNS(GOOD_SUMMARY)).state).toBe("failure");
    expect(resolvePreview(STATUS("error"), RUNS(GOOD_SUMMARY)).state).toBe("failure");
  });

  test("link que não vem do app da Vercel é ignorado", () => {
    expect(resolvePreview(STATUS("success"), RUNS(GOOD_SUMMARY, "github-actions")).state).toBe("pending");
  });

  test("host fora do padrão do projeto reprova (não testa URL de terceiro)", () => {
    const evil = "[x](https://vercel.live/open-feedback/outro-projeto-telles-tec.vercel.app?via=1)";
    expect(resolvePreview(STATUS("success"), RUNS(evil)).state).toBe("failure");
  });
});
