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

## Novo gate — head 19bd610 — correções do QA

**APROVADO** para `19bd610a18b6a0ef1180e15b932a5a9fb80ade1c`, tarefa #10. **0 críticos, 0 altos, 0 médios, 1 baixo, 0 informativos**. Persiste somente a Vercel Toolbar já descrita nas rodadas anteriores; não houve novo achado de segurança.

- Diff desde fac25e0 limitado a três arquivos: novo `public/favicon.ico`, link local do ícone no BaseLayout e CSS do hero/botão. Sem mudanças em conteúdo/dados, dependências/lock, fontes/licenças, configuração Astro ou headers. Não introduz HTML bruto, script, entrada dinâmica, coleta de dados ou destino externo.
- Preview da home HTTP 200; rota inexistente HTTP 404. Ambos mantêm os sete cabeçalhos com os valores de `headers.md`: CSP HTTP (frame-ancestors none, object-src none, base-uri self, form-action self, upgrade-insecure-requests), HSTS 63072000/includeSubDomains sem preload, nosniff, Referrer-Policy strict-origin-when-cross-origin, Permissions-Policy negando os nove recursos, X-Frame-Options DENY e COOP same-origin.
- Meta CSP do preview idêntica à gerada pelo build deste head, sem unsafe-inline/unsafe-eval/curingas. `frame-src 'none'`, fontes/CSS próprios e hashes de scripts preservados. Zero tags script no build. CSS `/_astro/index.BUQ8iION.css` HTTP 200 com SHA-256 igual ao build e cache immutable de um ano. No navegador, o único script externo observado segue sendo o feedback.js da Vercel, bloqueado pela política; não ampliar CSP.
- Favicon resolvido para `/favicon.ico` na mesma origem, HTTP 200, Content-Type image/vnd.microsoft.icon e nosniff. Bytes idênticos ao arquivo versionado (639 bytes); ICO válido com uma entrada PNG de 32 × 32. PNG interno só contém IHDR/pHYs/IDAT/IEND, sem EXIF/XMP. Inspeção visual do PNG extraído: AVAM branca sobre vermelho, sem dado pessoal ou código ativo. Não há nova fonte nem biblioteca no ativo.
- `og:image` continua local em `/img/og-avam.png`: HTTP 200 image/png, 1200 × 630 e bytes iguais ao repositório. Demais imagens, fontes e licenças são as mesmas da rodada fac25e0.
- CSS remove a animação de opacity do hero (keyframes só transform) e limita a transição de `.home-button`/span a transform. Navegador confirma opacity 1 no hero e transition-property transform no botão após carregar. A comprovação visual e o contraste no primeiro frame ficam com QA; este gate verifica a alteração e ausência de regressão de segurança.
- `npm ci --ignore-scripts --no-audit` e build com ASTRO_TELEMETRY_DISABLED=1 passaram; npm audit retornou zero vulnerabilidades conhecidas. Lock inalterado: seis entradas internas inBundle já justificadas na rodada anterior; fsevents é o único hasInstallScript.
- Varredura pelos padrões comuns de credenciais nos patches dos 15 commits exclusivos do PR e em dist: zero correspondências, sem imprimir possíveis valores. Não é garantia de ausência de todo segredo possível. Conteúdo não mudou desde o head aprovado anteriormente; sem nova PII ou promessa comercial. Navegador: zero links de nova aba sem noopener/noreferrer, zero formulários/iframes, meta noindex/nofollow mantida.

Achado [BAIXA], dono Backend: Toolbar injetada no HTML do preview gera erro de CSP no console. Evidência: tentativa de feedback.js em vercel.live bloqueada. Correção: desativar Toolbar sem liberar a origem na CSP. Mesmo risco e limite da rodada anterior.

Limites: produção, painel da Vercel, funcionalidades futuras e direitos de imagem não reavaliados; testes de contraste/quadro inicial ficam com QA. Fonte de conteúdo: [aprovação SEO deste head](https://github.com/marcelosftelles/oticas-avam-site/pull/34#issuecomment-7251254989). Nenhum código de produto alterado. Ficaram localmente a worktree `wt-gate34-r3` com node_modules/dist, o JSON `audit34-r3-evidence.json` e o PNG extraído `favicon34-r3.png`; reutilizado o verificador local da rodada anterior. Somente relatório versionado.

HANDOFF | Para: Orquestrador | Status: APROVADO | Entregue: gate do head 19bd610; 0 críticos, 0 altos, 0 médios, 1 baixo, 0 informativos | PR: gate #34; relatório #46 | Pendências: Toolbar; encaminhar QA para contraste/primeiro frame | Preciso de: nada
