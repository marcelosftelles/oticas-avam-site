# Gate de segurança do PR #34

**APROVADO** para `85a7b28b2b159a9543805d5156b9ebb70278a5e3`. 0 críticos, 0 altos, 0 médios, 1 baixo e 0 informativos.

## Verificações

- A home do preview retornou HTTP 200 com os sete cabeçalhos esperados. A CSP HTTP inclui `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'` e `upgrade-insecure-requests`. A política na meta tag restringe os recursos à própria origem, com exceção de `data:` para imagens e hashes SHA-256 em `script-src`. `style-src` permite CSS próprio e `frame-src 'none'` bloqueia iframes. As duas políticas estão sem `unsafe-inline` e `unsafe-eval`. Na rota inexistente, conferi a CSP HTTP.
- O build local com `npm ci --ignore-scripts --no-audit` e `npm run build` gerou uma página, com a meta CSP e zero tags `script`. Os nomes do CSS e do WOFF2 no build coincidem com os do preview.
- O navegador carregou CSS, a fonte DM Sans e o logo WebP da própria origem. A fonte apareceu como carregada. O CSS e a fonte receberam `Cache-Control: public, max-age=31536000, immutable`. Nenhum recurso externo carregou. O único script no HTML servido é a injeção do preview descrita abaixo, bloqueada pela CSP. A resposta com `x-vercel-skip-toolbar: 1` conserva a CSP e contém zero tags `script`.
- Instagram e TikTok são links HTTPS que abrem na mesma aba. Os três links de rota do Google Maps abrem em outra aba com `rel="noopener noreferrer"`. O WhatsApp está desabilitado enquanto o número está pendente. O caminho ativo em `src/components/WhatsAppAction.astro` usa `https://wa.me/` e abre na mesma aba. O destino e o comportamento com o número confirmado ficam para a #16.
- A licença SIL OFL 1.1 da DM Sans está versionada em `src/styles/fonts/DM-Sans-OFL.txt`, ao lado do WOFF2. `npm audit` retornou zero vulnerabilidades conhecidas, o PR não alterou as dependências e a busca por padrões comuns de credenciais no histórico do PR não encontrou correspondências.
- O preview traz `X-Robots-Tag: noindex`, e o HTML inclui o `noindex, nofollow` temporário acordado para antes do lançamento.

## Achado baixo

**A Vercel injeta um script de feedback no preview.** Onde: resposta HTML de `/` no preview. Risco: erros no console que podem confundir o gate automatizado de CSP. Se a permissão de scripts for ampliada, a barra de feedback pode carregar código de terceiro. Evidência: o HTML padrão referencia `https://vercel.live/_next-live/feedback/feedback.js`. O navegador registra o bloqueio pela CSP e zero bytes do script. Com o cabeçalho de requisição `x-vercel-skip-toolbar: 1`, a tag some. Correção proposta: Backend desativa a Vercel Toolbar nos previews, preservando a política de scripts. QA pode usar o cabeçalho de requisição para testes automatizados enquanto isso.

## Referências

- [PR #34](https://github.com/marcelosftelles/oticas-avam-site/pull/34)
- [Controle da Vercel Toolbar](https://vercel.com/docs/vercel-toolbar/managing-toolbar)
- [SIL OFL da DM Sans](https://github.com/google/fonts/blob/main/ofl/dmsans/OFL.txt)
