// Resumo em Markdown do resultado do Playwright, para o painel do GitHub Actions.
// Uso: node tests/support/resumo.mjs tests/test-results/resultado.json
// Deixa explícito o que foi PULADO e por quê, para não haver falso verde escondido.
import { readFileSync } from "node:fs";

const file = process.argv[2];
const report = JSON.parse(readFileSync(file, "utf8"));

const counts = { passed: 0, failed: 0, flaky: 0, skipped: 0 };
const skipReasons = new Map();
const failures = [];

function visit(suite) {
  for (const spec of suite.specs ?? []) {
    for (const test of spec.tests ?? []) {
      const name = `${test.projectName} › ${spec.title}`;
      if (test.status === "expected") counts.passed += 1;
      else if (test.status === "flaky") {
        counts.flaky += 1;
        failures.push(`${name} (instável)`);
      } else if (test.status === "skipped") {
        counts.skipped += 1;
        const note = test.annotations?.find((a) => a.type === "skip" || a.type === "fixme");
        const reason =
          note?.description ??
          (note?.type === "fixme"
            ? "PENDENTE: depende de seção ainda não construída (tests/e2e/pendentes.spec.ts)"
            : "sem motivo informado");
        skipReasons.set(reason, (skipReasons.get(reason) ?? 0) + 1);
      } else {
        counts.failed += 1;
        failures.push(name);
      }
    }
  }
  for (const child of suite.suites ?? []) visit(child);
}
for (const suite of report.suites ?? []) visit(suite);

const total = counts.passed + counts.failed + counts.flaky + counts.skipped;
const lines = [
  `| Total | Passaram | Falharam | Instáveis | Pulados |`,
  `|---|---|---|---|---|`,
  `| ${total} | ${counts.passed} | ${counts.failed} | ${counts.flaky} | ${counts.skipped} |`,
  "",
];

if (counts.skipped > 0) {
  lines.push("**Testes pulados (não avaliados, não são verdes):**", "");
  for (const [reason, n] of skipReasons) lines.push(`- ${n}× ${reason}`);
  lines.push("");
}
if (failures.length > 0) {
  lines.push("**Falhas:**", "", ...failures.map((f) => `- ${f}`), "");
}
if (counts.passed === 0 && counts.failed === 0) {
  lines.push("> Nenhum teste foi executado de fato. O gate de páginas NÃO foi avaliado.", "");
}

console.log(lines.join("\n"));
process.exit(counts.failed + counts.flaky > 0 ? 1 : 0);
