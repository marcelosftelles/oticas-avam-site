// Varredura de segredos em dist/ (docs/security/CHECKLIST-GATE.md, seção 1).
//
// REGRA: a saída NUNCA contém o texto que casou. Só arquivo, linha e nome da regra: se
// houver uma credencial real no bundle, o log público do CI não pode copiá-la.
// Códigos de saída: 0 = limpo, 1 = segredo detectado, 2 = erro do scanner (também reprova).
//
// Roda com o Node puro (`node tests/support/segredos.ts dist`), sem dependências.

import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

export interface Finding {
  /** Caminho relativo à pasta varrida, com `/`. */
  file: string;
  line: number;
  /** Nome da regra. Nunca o valor encontrado. */
  rule: string;
}

export interface ScanResult {
  filesScanned: number;
  findings: Finding[];
}

export const RULES: { name: string; pattern: RegExp }[] = [
  { name: "chave Stripe (sk_live/sk_test)", pattern: /sk_(live|test)/ },
  { name: "atribuição de api key", pattern: /api[_-]?key["' ]*[:=]/i },
  { name: "atribuição de secret", pattern: /secret["' ]*[:=]/i },
  { name: "chave privada (BEGIN PRIVATE KEY)", pattern: /BEGIN (RSA |EC |DSA |OPENSSH )?PRIVATE KEY/ },
  { name: "chave de acesso AWS (AKIA)", pattern: /AKIA[0-9A-Z]{16}/ },
  { name: "token do GitHub (gh*_)", pattern: /gh[pousr]_[A-Za-z0-9]{36,}/ },
  { name: "token do Slack (xox*-)", pattern: /xox[baprs]-[A-Za-z0-9-]{10,}/ },
  { name: "chave de API do Google (AIza)", pattern: /AIza[0-9A-Za-z_-]{35}/ },
];

export class ScannerError extends Error {}

function listFiles(dir: string): string[] {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch (error) {
    throw new ScannerError(`não foi possível ler a pasta: ${(error as NodeJS.ErrnoException).code ?? "erro"}`);
  }
  return entries.flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return listFiles(full);
    if (entry.isFile()) return [full];
    throw new ScannerError("entrada não regular em dist");
  });
}

/** Varre `root` e devolve onde há padrão de segredo. Lança `ScannerError` se não conseguir ler algo. */
export function scanDirectory(root: string): ScanResult {
  const findings: Finding[] = [];
  let filesScanned = 0;

  for (const file of listFiles(root)) {
    let content: Buffer;
    try {
      content = readFileSync(file);
    } catch (error) {
      throw new ScannerError(`não foi possível ler arquivo: ${(error as NodeJS.ErrnoException).code ?? "erro"}`);
    }
    filesScanned += 1;

    const relative = path.relative(root, file).split(path.sep).join("/");
    content
      .toString("latin1")
      .split("\n")
      .forEach((text, index) => {
        for (const rule of RULES) {
          if (rule.pattern.test(text)) findings.push({ file: relative, line: index + 1, rule: rule.name });
        }
      });
  }
  return { filesScanned, findings };
}

/** Linhas de relatório. Só arquivo, linha e regra. */
export function formatReport(root: string, result: ScanResult): string[] {
  const lines = [`Varredura de segredos: ${result.filesScanned} arquivo(s) lido(s).`];
  for (const { file, line, rule } of result.findings) {
    const safePath = RULES.some(({ pattern }) => pattern.test(file)) ? "[arquivo omitido]" : file;
    const location = path.posix.join(path.basename(root), safePath)
      .replaceAll("%", "%25").replaceAll("\r", "%0D").replaceAll("\n", "%0A").replaceAll(":", "%3A").replaceAll(",", "%2C");
    lines.push(`::error file=${location},line=${line}::Possível segredo (${rule}). O valor não é exibido.`);
  }
  if (result.findings.length > 0) {
    lines.push(
      `${result.findings.length} ocorrência(s). Se for uma credencial real, REVOGUE e troque no provedor: apagar do histórico não basta (repositório público).`,
    );
  }
  return lines;
}

function main(): number {
  const root = process.argv[2];
  if (!root) {
    console.log("::error::Uso: node tests/support/segredos.ts <pasta>");
    return 2;
  }
  try {
    const result = scanDirectory(root);
    for (const line of formatReport(root, result)) console.log(line);
    return result.findings.length > 0 ? 1 : 0;
  } catch (error) {
    // A mensagem de ScannerError só traz caminho e código do erro, nunca conteúdo de arquivo.
    const message = error instanceof ScannerError ? error.message : "erro inesperado";
    console.log(`::error::Falha do scanner de segredos (isto reprova o job): ${message}`);
    return 2;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  process.exit(main());
}
