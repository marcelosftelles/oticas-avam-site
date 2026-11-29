# Gate de segurança do PR #50

**APROVADO** para `b010204db499d4e726336a46989427f0bea67f36`, issue #14 (configuração CSP, sem componente). Contagem: **0 críticos, 0 altos, 0 médios, 1 baixo persistente, 0 informativos**. Nenhum novo achado introduzido pelo diff.

## Evidências

- Head confirmado por `gh pr view 50`. Diff restrito a `astro.config.mjs` e `docs/security/headers.md`; decisão 4 do Celo em `docs/decisoes/2026-11-28-decisoes-do-celo.md` autoriza mapa Google dentro do site, criado só após clique.
- Comparação da configuração com o commit pai, normalizando apenas CRLF/LF: única alteração é `frame-src 'none'` para **`frame-src https://www.google.com`**. Nenhum curinga, domínio adicional, permissão de script ou outra diretiva alterada. `vercel.json`, package.json e package-lock.json inalterados.
- Preview `https://oticas-avam-site-git-backend-csp-mapa-telles-tec.vercel.app/` respondeu HTTP 200. Meta CSP no HTML servido é idêntica à do build local deste head; navegador também confirmou frame-src exatamente https://www.google.com. Default-src self, img-src self/data, font-src self, connect-src self, script-src self + cinco hashes SHA-256 e style-src self preservados; sem unsafe-inline, unsafe-eval ou curingas.
- Os sete cabeçalhos HTTP do preview correspondem exatamente ao vercel.json. CSP HTTP: `frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests`. HSTS 63072000/includeSubDomains sem preload; nosniff; strict-origin-when-cross-origin; nove Permissions-Policy negadas; X-Frame-Options DENY; COOP same-origin.
- Política combinada coerente com headers.md: meta controla os frames filhos que o site pode abrir; frame-ancestors no HTTP continua proibindo que outros sites embutam o próprio site. X-Frame-Options DENY no documento pai não proíbe o pai de criar um iframe externo. O cabeçalho não contém frame-src/default-src/child-src que contradiga a permissão da meta; não duplicar script-src/style-src no HTTP sem os hashes.
- Zero iframes no HTML gerado e no DOM; nenhuma requisição Google observada antes de qualquer interação. Este PR apenas permite o domínio: não implementa o mapa nem comprova carregamento sob clique do futuro componente. Noindex/nofollow preservado.
- `npm ci --ignore-scripts --no-audit` e build com ASTRO_TELEMETRY_DISABLED=1 passaram, uma página gerada. `npm audit --json`: zero vulnerabilidades conhecidas. Varredura por padrões comuns de credenciais no patch do commit e em todos os arquivos de dist: zero correspondências, sem imprimir possíveis valores; não prova ausência de qualquer segredo possível. Nenhum dado pessoal, script ou recurso externo novo no diff.

## [BAIXA] Toolbar da Vercel continua injetada e bloqueada

Onde: resposta HTML da home do preview.
Risco: erro no console pode interferir em verificações de CSP; liberar o domínio para esconder o erro adicionaria script externo desnecessário.
Evidência: navegador registra bloqueio de `https://vercel.live/_next-live/feedback/feedback.js` por script-src. Mesmo achado pré-existente do PR #34, sem regressão neste PR.
Correção proposta/dono: Backend desativa Toolbar no preview, preservando CSP. Não bloqueia este gate.

## Limites e entrega

Componente, destino concreto do iframe e carregamento somente após clique devem passar por gate próprio da #14. Não testei produção nem carreguei mapa/iframe Google. Nenhum código de produto alterado; somente este relatório. Ficaram locais a worktree `wt-gate50` com node_modules/dist e o verificador `audit50.mjs` na pasta do agente.

Referências técnicas: [MDN frame-src](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-src) e [MDN frame-ancestors](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-ancestors).

HANDOFF | Para: Orquestrador | Status: APROVADO | Entregue: gate #50; 0 críticos, 0 altos, 0 médios, 1 baixo persistente, 0 informativos | PR: relatório desta branch; gate #50 | Pendências: Toolbar; componente do mapa em gate separado | Preciso de: nada
