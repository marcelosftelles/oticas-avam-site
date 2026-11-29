// Regras de cabeçalhos de segurança, valor por valor, de docs/security/headers.md.
// Funções puras: o spec as aplica ao preview e os testes unitários cobrem caso bom e ruim.

/** Seção 1 de headers.md. Comparação exata (sem diferenciar maiúsculas nem espaços extras). */
export const EXACT_HEADERS: Record<string, string> = {
  "strict-transport-security": "max-age=63072000; includeSubDomains", // sem `preload` até o Celo confirmar o domínio
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "x-frame-options": "DENY",
  "cross-origin-opener-policy": "same-origin",
};

/** Permissions-Policy: exatamente estas nove, todas com lista vazia `()`. */
export const PERMISSIONS = [
  "accelerometer",
  "camera",
  "geolocation",
  "gyroscope",
  "magnetometer",
  "microphone",
  "payment",
  "usb",
  "browsing-topics",
];

/** Cabeçalho CSP (seção 2, etapa 2): só as diretivas que não conflitam com os hashes da meta. */
export const CSP_HEADER_DIRECTIVES: Record<string, string[]> = {
  "frame-ancestors": ["'none'"],
  "object-src": ["'none'"],
  "base-uri": ["'self'"],
  "form-action": ["'self'"],
  "upgrade-insecure-requests": [],
};

/** Política efetiva alvo (seção 2). `hashes` = permite tokens 'sha256-...' além dos listados. */
export const CSP_TARGET: Record<string, { tokens: string[]; hashes: boolean }> = {
  "default-src": { tokens: ["'self'"], hashes: false },
  "script-src": { tokens: ["'self'"], hashes: true },
  "style-src": { tokens: ["'self'"], hashes: true },
  "img-src": { tokens: ["'self'", "data:"], hashes: false },
  "font-src": { tokens: ["'self'"], hashes: false },
  "connect-src": { tokens: ["'self'"], hashes: false },
  "frame-src": { tokens: ["'none'"], hashes: false },
  "object-src": { tokens: ["'none'"], hashes: false },
  "base-uri": { tokens: ["'self'"], hashes: false },
  "form-action": { tokens: ["'self'"], hashes: false },
  "frame-ancestors": { tokens: ["'none'"], hashes: false },
  "upgrade-insecure-requests": { tokens: [], hashes: false },
};

const HASH_TOKEN = /^'sha(256|384|512)-[A-Za-z0-9+/_-]+={0,2}'$/;

/** Diretivas de uma política CSP: nome (minúsculo) → tokens. */
export function parseDirectives(csp: string): Map<string, string[]> {
  const directives = new Map<string, string[]>();
  for (const part of csp.split(";")) {
    const [name, ...tokens] = part.trim().split(/\s+/);
    if (name) directives.set(name.toLowerCase(), tokens);
  }
  return directives;
}

const normalize = (value: string) => value.replace(/\s+/g, " ").trim().toLowerCase();

function sameSet(a: string[], b: string[]): boolean {
  return a.length === b.length && [...a].sort().join("|") === [...b].sort().join("|");
}

export interface HeaderCheckOptions {
  /** CSP lida da meta do HTML, ou null se a resposta não for HTML com meta. */
  metaCsp: string | null;
  /** Resposta HTML 200 de página estática: a meta com os hashes é obrigatória. */
  requireMetaCsp: boolean;
}

/** Devolve a lista de problemas (vazia = tudo certo). */
export function checkSecurityHeaders(headers: Record<string, string>, options: HeaderCheckOptions): string[] {
  const problems: string[] = [];

  for (const [name, expected] of Object.entries(EXACT_HEADERS)) {
    const actual = headers[name];
    if (actual === undefined) problems.push(`${name} ausente`);
    else if (normalize(actual) !== normalize(expected)) problems.push(`${name} = "${actual}" (esperado "${expected}")`);
  }

  // Permissions-Policy: as nove diretivas, todas com lista vazia, sem sobras.
  const permissions = headers["permissions-policy"];
  if (permissions === undefined) problems.push("permissions-policy ausente");
  else {
    const found = new Map<string, string>();
    for (const entry of permissions.split(",")) {
      const [name, ...rest] = entry.split("=");
      const key = name.trim().toLowerCase();
      if (found.has(key)) problems.push(`permissions-policy repetida: ${key}`);
      found.set(key, rest.join("=").trim());
    }
    for (const name of PERMISSIONS) {
      if (!found.has(name)) problems.push(`permissions-policy sem ${name}`);
      else if (found.get(name) !== "()") problems.push(`permissions-policy ${name}=${found.get(name)} (esperado ())`);
    }
    for (const name of found.keys()) {
      if (!PERMISSIONS.includes(name)) problems.push(`permissions-policy com permissão não prevista: ${name}`);
    }
  }

  // CSP do cabeçalho.
  const header = headers["content-security-policy"];
  if (header === undefined) problems.push("content-security-policy ausente");
  const headerDirectives = header === undefined ? new Map<string, string[]>() : parseDirectives(header);
  const metaDirectives = options.metaCsp === null ? new Map<string, string[]>() : parseDirectives(options.metaCsp);

  if (header !== undefined) {
    for (const [name, tokens] of Object.entries(CSP_HEADER_DIRECTIVES)) {
      const actual = headerDirectives.get(name);
      if (actual === undefined) problems.push(`CSP (cabeçalho) sem ${name}`);
      else if (!sameSet(actual, tokens)) problems.push(`CSP (cabeçalho) ${name} = "${actual.join(" ")}" (esperado "${tokens.join(" ")}")`);
    }
  }
  // Aceitamos o formato dividido do Astro ou a política completa no próprio cabeçalho.
  const fullHeader = Object.keys(CSP_TARGET).every((name) => headerDirectives.has(name));
  if (options.requireMetaCsp && !fullHeader && options.metaCsp === null) {
    problems.push("CSP em <meta> (com os hashes de script e estilo) ausente na página");
  }
  for (const [policy, directives] of [[header, headerDirectives], [options.metaCsp, metaDirectives]] as const) {
    if (policy && policy.split(";").filter((part) => part.trim()).length !== directives.size) {
      problems.push("CSP com diretiva repetida");
    }
  }
  for (const [name, tokens] of [...headerDirectives, ...metaDirectives]) {
    const rule = Object.hasOwn(CSP_TARGET, name) ? CSP_TARGET[name] : undefined;
    if (!rule) {
      problems.push(`CSP com diretiva não prevista: ${name}`);
      continue;
    }
    const plain = tokens.filter((token) => !(rule.hashes && HASH_TOKEN.test(token)));
    if (!sameSet(plain, rule.tokens)) problems.push(`CSP ${name} com valor fora da especificação: ${tokens.join(" ")}`);
    if (tokens.some((token) => token === "*" || token === "https:" || token === "http:")) problems.push(`CSP ${name} com curinga ${tokens.join(" ")}`);
  }
  if (!fullHeader) {
    for (const name of headerDirectives.keys()) {
      if (!Object.hasOwn(CSP_HEADER_DIRECTIVES, name)) problems.push(`CSP do cabeçalho dividido com diretiva extra: ${name}`);
    }
    if (options.metaCsp !== null) {
      for (const name of Object.keys(CSP_TARGET)) {
        if (!headerDirectives.has(name) && !metaDirectives.has(name)) problems.push(`CSP efetiva sem ${name}`);
      }
    }
  }

  return [...new Set(problems)];
}

/** Origens que o gate aceita testar: o preview do projeto na Vercel, ou a produção informada. */
export function isTrustedOrigin(baseUrl: string, productionOrigin?: string): boolean {
  let origin: URL;
  try {
    origin = new URL(baseUrl);
  } catch {
    return false;
  }
  if (origin.protocol !== "https:" || origin.port || origin.username || origin.password ||
      origin.pathname !== "/" || origin.search || origin.hash) return false;
  if (productionOrigin && origin.origin === new URL(productionOrigin).origin) return true;
  return /^oticas-avam-site-[a-z0-9-]+-telles-tec\.vercel\.app$/.test(origin.hostname);
}
