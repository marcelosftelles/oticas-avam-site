# Gate de segurança do PR #27

**APROVADO** para o commit `fe038611a5fe7cc53cf7f78f8ea45e9a83e99ebc`. 0 críticos, 0 altos, 0 médios, 0 baixos e 1 informativo.

- Após o preview abrir sem login, `/` e `/__security-gate-27-missing` retornaram 404 com exatamente os sete cabeçalhos da regra global de `vercel.json`. A CSP HTTP inclui `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'` e `upgrade-insecure-requests`. HSTS chegou com `max-age=63072000; includeSubDomains`, sem `preload`. Também chegaram `nosniff`, `strict-origin-when-cross-origin`, a Permissions-Policy especificada, `X-Frame-Options: DENY` e `Cross-Origin-Opener-Policy: same-origin`.
- `npm ci --ignore-scripts --no-audit` e `npm run build` passaram. O commit gerou zero páginas. Uma página temporária local confirmou a CSP em meta com `script-src` e `style-src` restritos à própria origem e a hashes SHA-256, além de `frame-src 'none'`. A página temporária foi excluída. Falta conferir no preview a CSP junto com o HTML das primeiras páginas e o cache em arquivos reais de `/_astro/`. A API fica para a #17.
- `vercel.json` passou na leitura como JSON. Os seis arquivos do diff estão sem BOM. `git check-ignore --no-index` confirmou as exclusões de `.npmrc`, arquivos `.pem` e `.key`, `.env`, `.env.development`, `dist/` e `.vercel/`.
- `npm audit --json` retornou zero vulnerabilidades conhecidas. A busca por padrões comuns de credenciais no histórico do PR não encontrou correspondências. `.env.example` contém só comentários.

## Mapa da issue #14

Mantenha `frame-src 'none'` em `astro.config.mjs` neste PR. Na #14, use `frame-src https://www.google.com` para a origem do iframe de mapa documentado pelo Google. Crie o iframe e inicie o primeiro pedido ao Google só após o clique. Preserve `frame-ancestors 'none'` no cabeçalho. No preview da #14, confira a origem efetiva do iframe, a ausência de pedidos ao Google antes do clique e o carregamento sem violações de CSP após o clique.

## Achado informativo

**Shiki usa estilos inline incompatíveis com a CSP atual.** Onde: `astro.config.mjs`. Risco: perda de formatação de código caso o site venha a publicar Markdown com realce de sintaxe. Evidência: aviso do Astro em `npm run build`. Correção proposta: se esse conteúdo entrar, Backend configura realce compatível, como Prism com CSS local, e verifica no preview. Sem impacto no escopo atual.

## Referências

- [PR #27](https://github.com/marcelosftelles/oticas-avam-site/pull/27)
- [Configuração de CSP do Astro](https://docs.astro.build/en/reference/configuration-reference/#securitycsp)
- [Configuração da Vercel](https://vercel.com/docs/project-configuration/vercel-json#headers)
- [Iframe de mapa do Google](https://developers.google.com/maps/documentation/embed/embedding-map)
