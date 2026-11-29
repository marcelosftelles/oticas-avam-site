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

## Novo gate — 29/11/2026 — head fac25e0

**APROVADO** para `fac25e094bd621ab2766bff1a6d61042b7aa7d64` (tarefa #10). Contagem desta rodada: **0 críticos, 0 altos, 0 médios, 1 baixo, 0 informativos**. O baixo é a persistência da Toolbar já registrada acima; nenhum novo achado bloqueante.

### Evidências verificadas nesta rodada

- PR #34 estava aberto com esse head. Revisão do diff contra `origin/main`, dos componentes, dados importados, estilos e configuração. Nenhum código de produto alterado pela auditoria.
- Preview: `https://oticas-avam-site-git-frontend-layout-base-telles-tec.vercel.app/`, HTTP 200. Home e rota inexistente (HTTP 404) entregaram os sete cabeçalhos de `headers.md` com valores previstos: CSP HTTP com `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, `upgrade-insecure-requests`; HSTS de 63072000 segundos com includeSubDomains, sem preload; nosniff; Referrer-Policy strict-origin-when-cross-origin; nove permissões negadas; X-Frame-Options DENY; COOP same-origin.
- Meta CSP no HTML real idêntica à do build do head: default-src self, img-src self/data, font-src self, connect-src self, frame-src none, script-src self + cinco hashes SHA-256, style-src self. Sem unsafe-inline, unsafe-eval ou curingas. Build local com zero tags script. CSS `/_astro/index.BSYFXbpS.css` HTTP 200, bytes com mesmo SHA-256 do build, cache de um ano e immutable.
- Navegador: fontes DM Sans e Archivo, CSS e imagens iniciais da própria origem. Nenhum iframe ou formulário; três perguntas no FAQ; zero links wa.me enquanto o número é null. Oito links que abrem nova aba têm `noopener noreferrer`; destinos HTTPS Google Maps/Instagram/TikTok. Link do Instagram na seção Sobre abre na mesma aba. Sem parâmetros de rastreio nos links; rotas têm apenas api/destination.
- `og:image` é uma URL HTTPS da própria origem em `/img/og-avam.png`: HTTP 200, Content-Type image/png, 1200 × 630; bytes idênticos ao arquivo versionado. Inspeção visual: logo AVAM, sem dado pessoal. PNG contém somente IHDR/pHYs/IDAT/IEND; os onze WebP contêm somente dados VP8/VP8L, sem chunks EXIF/XMP. Archivo e DM Sans têm licenças SIL OFL 1.1 no repositório; fontes auto-hospedadas.
- `npm ci --ignore-scripts --no-audit` e `ASTRO_TELEMETRY_DISABLED=1 npm run build`: sucesso. `npm audit --json`: zero vulnerabilidades conhecidas. `package.json` e lock não mudam neste PR. As entradas externas do lock apontam para registry.npmjs.org com integridade SHA-512; seis entradas internas sem resolved/integrity têm inBundle=true e são cobertas pelo pacote que as contém. Único hasInstallScript: fsevents, opcional de macOS, já revisado anteriormente.
- Varredura local por padrões comuns de credenciais nos patches dos 14 commits exclusivos do PR e em todos os arquivos de dist: zero correspondências; a varredura conta achados sem imprimir possíveis valores. Isso não prova ausência de todo segredo possível. Revisão dos dados/textos: informações comerciais, sem novos dados pessoais identificados. Não há set:html, innerHTML, eval, manipuladores inline nem conteúdo de usuário na implementação revisada. Campos são interpolados pelo Astro; rotas Maps usam URL/searchParams e mensagem WhatsApp usa encodeURIComponent. Nenhuma entrada pública dinâmica ou endpoint novo.
- FAQ exclui answer=null antes da renderização; nenhuma resposta pendente no HTML observado. Imagens de pessoas/ambiente são identificadas como ilustrativas nos textos alternativos ou legendas; não se apresentam como clientes/depoimentos reais. Nenhuma promessa de exame grátis, prazo ou garantia não confirmada nos textos renderizados.
- `noindex, nofollow` na meta e X-Robots-Tag noindex presentes. Canonical/og:url do preview não configuram domínio oficial; lançamento permanece fora deste gate.

### [BAIXA] Toolbar do preview permanece injetada e bloqueada

Onde: HTML servido da home, tag apontando para `https://vercel.live/_next-live/feedback/feedback.js`.
Risco: erro de CSP no console interfere em verificações automatizadas; ampliar a política para contorná-lo permitiria código externo desnecessário.
Evidência: navegador registrou violação em script-src; script externo não foi autorizado pela CSP. Build local não contém a tag.
Correção proposta: Backend desativa a Toolbar no preview, preservando a CSP. Sem veto de merge nesta rodada; não liberar vercel.live na política para esconder o erro.

### Limites e arquivos locais

Não testados: produção, painel de contas/Vercel, reconhecimento facial ou procedência autoral das imagens ilustrativas, futuro formulário, iframe de mapa ou WhatsApp com número real. Recursos abaixo da dobra não foram todos carregados pelo navegador; caminhos e arquivos foram revisados no código/build. Nenhum teste agressivo ou envio de dados foi feito. Política de privacidade e retenção voltam ao gate quando houver coleta de dados.

A auditoria deixou uma worktree própria `wt-gate34-r2` com node_modules/dist e, na pasta do agente, o verificador `audit34-r2.mjs` e seu JSON de evidência `audit34-r2-evidence.json`. Somente este relatório é versionado.

Referências: [MDN — CSP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy), [Vercel — gerenciar Toolbar](https://vercel.com/docs/vercel-toolbar/managing-toolbar). A confirmação de conteúdo pelo SEO está no [comentário da rodada](https://github.com/marcelosftelles/oticas-avam-site/pull/34#issuecomment-7251119294).

HANDOFF | Para: Orquestrador | Status: APROVADO | Entregue: head fac25e0; 0 críticos, 0 altos, 0 médios, 1 baixo, 0 informativos | PR: gate #34; relatório desta branch | Pendências: Toolbar e validações futuras descritas acima; pode encaminhar ao QA | Preciso de: nada
