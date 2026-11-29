import { expect, test } from "@playwright/test";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { scanDirectory } from "../support/segredos";

// A varredura de segredos nunca pode imprimir o valor, e erro do scanner reprova.
// Marcadores FICTÍCIOS: nenhum valor real aparece aqui.

const SCRIPT = path.resolve(import.meta.dirname, "..", "support", "segredos.ts");
// Montado em partes para que este arquivo não case com as regras da própria varredura.
const FAKE_STRIPE = ["sk", "_live_", "FICTICIO", "0123456789"].join("");
const FAKE_AWS = ["AK", "IA", "FICTICIO0123456789".slice(0, 16)].join("");

const temporaryDirs: string[] = [];
test.afterEach(() => {
  for (const dir of temporaryDirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

function fixture(files: Record<string, string | Buffer>): string {
  const dir = mkdtempSync(path.join(tmpdir(), "avam-segredos-"));
  temporaryDirs.push(dir);
  for (const [name, content] of Object.entries(files)) {
    const full = path.join(dir, name);
    mkdirSync(path.dirname(full), { recursive: true });
    writeFileSync(full, content);
  }
  return dir;
}

/** Roda o scanner como o CI roda: Node puro, sem o carregador do Playwright. */
function runCli(argument?: string) {
  const result = spawnSync(process.execPath, argument === undefined ? [SCRIPT] : [SCRIPT, argument], { encoding: "utf8" });
  return { code: result.status, output: `${result.stdout}${result.stderr}` };
}

test.describe("Varredura de segredos", () => {
  test("pasta limpa: exit 0", () => {
    const dir = fixture({ "index.html": "<html><body>Óticas AVAM</body></html>", "_astro/app.js": "console.log('ok')" });
    const { code, output } = runCli(dir);
    expect(code, output).toBe(0);
    expect(output).toContain("2 arquivo(s)");
  });

  test("detecta o segredo, falha com exit 1 e NÃO imprime o valor", () => {
    const dir = fixture({
      "index.html": "<html></html>",
      "_astro/app.js": `const a = 1;\nconst chave = "${FAKE_STRIPE}";\n`,
      "bundle/aws.js": `x="${FAKE_AWS}"`,
    });
    const { code, output } = runCli(dir);
    expect(code).toBe(1);
    // Só arquivo, linha e regra:
    expect(output).toContain("_astro/app.js,line=2");
    expect(output).toContain("chave Stripe");
    expect(output).toContain("bundle/aws.js,line=1");
    expect(output).toContain("chave de acesso AWS");
    // O valor (nem um pedaço dele) nunca aparece no log:
    expect(output).not.toContain(FAKE_STRIPE);
    expect(output).not.toContain("FICTICIO");
    expect(output).not.toContain("0123456789");
    expect(output).not.toContain(FAKE_AWS);
  });

  test("erro do scanner reprova (exit 2), não vira 'sem achado'", () => {
    const missing = runCli(path.join(tmpdir(), "avam-pasta-que-nao-existe"));
    expect(missing.code).toBe(2);
    expect(missing.output).toContain("Falha do scanner");

    const arquivoNoLugarDePasta = fixture({ "x.txt": "oi" });
    expect(runCli(path.join(arquivoNoLugarDePasta, "x.txt")).code).toBe(2);

    const semArgumento = runCli();
    expect(semArgumento.code).toBe(2);
  });

  test("a mensagem de erro não contém conteúdo de arquivo", () => {
    const dir = fixture({ "a.js": `x="${FAKE_STRIPE}"` });
    const { output } = runCli(path.join(dir, "nao-existe"));
    expect(output).not.toContain("FICTICIO");
  });

  test("varre os arquivos mesmo com extensão de mídia ou byte nulo", () => {
    const dir = fixture({
      "logo.png": Buffer.from(`PNG ${FAKE_STRIPE}`),
      "fonte.woff2": Buffer.from(`xx ${FAKE_STRIPE}`),
      "dado.bin": Buffer.concat([Buffer.from([0, 1, 2]), Buffer.from(FAKE_STRIPE)]),
      "app.js": `y="${FAKE_STRIPE}"`,
    });
    const result = scanDirectory(dir);
    expect(result.findings.map((finding) => finding.file).sort()).toEqual(["app.js", "dado.bin", "fonte.woff2", "logo.png"]);
  });

  test("cobre as regras do checklist: private key, secret e api key", () => {
    const dir = fixture({
      "a.js": "-----BEGIN PRIVATE KEY-----",
      "b.js": 'const apiKey: "x"',
      "c.js": "const SECRET = 'x'",
      "d.js": "const API_KEY=1",
    });
    const rules = scanDirectory(dir).findings.map((finding) => `${finding.file}:${finding.rule}`);
    expect(rules).toEqual([
      "a.js:chave privada (BEGIN PRIVATE KEY)",
      "b.js:atribuição de api key",
      "c.js:atribuição de secret",
      "d.js:atribuição de api key",
    ]);
  });
});
