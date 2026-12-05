# Testes e quality gate

Dono: QA. Pipeline em `.github/workflows/qa.yml`; metas do Lighthouse em `lighthouserc.cjs`.

As ferramentas de QA têm `package.json` próprio nesta pasta, isolado do site: Playwright, axe e Lighthouse CI não entram no `package.json` da raiz nem no build da Vercel.

## Rodar localmente

```bash
npm ci                       # na raiz: instala o site
npm run build                # gera dist/
cd tests
npm ci
npx playwright install chromium firefox webkit
npm test                     # 3 navegadores x mobile (390 px) e desktop (1280 px)
npm run lhci                 # Lighthouse mobile sobre dist/
```

Relatório HTML do Playwright em `tests/playwright-report/`. Relatório do Lighthouse em `tests/lhci-report/`.

## O que roda e quando

| Pasta | O quê | Ativa quando |
|---|---|---|
| `e2e/smoke` | status 200, `lang="pt-BR"`, sem erro de console, sem 4xx/5xx, sem rolagem horizontal, sem requisição a terceiros, 404 | existe página em `src/pages/` |
| `e2e/links` | `https`, `rel="noopener noreferrer"` em `_blank`, `tel:` e `wa.me` no padrão, sem encurtador, link interno sem quebra | existe página |
| `a11y/axe` | axe WCAG 2.2 AA: serious e critical reprovam; moderate e minor ficam anotados | existe página |
| `seo/seo` | um `h1` (inclusive escondido) e visível, sem salto de heading, title até 60 e description até 155 caracteres, JSON-LD com JSON válido, termos proibidos, title e description únicos entre páginas, texto principal sem JavaScript | existe página |
| `seo/seo` (Open Graph) | `og:title`, `og:description` (até 155), `og:type`; `og:locale` = `pt_BR` se existir; `og:image` absoluta se existir (ausente vira aviso) | existe página |
| `seo/seo` (canonical e og:url) | canonical = `site` + caminho, único; `og:url` igual | `site` definido na configuração (valor efetivo) |
| `seo/seo` (robots, sitemap) | `robots.txt` 200, sem `Disallow: /` para `*`, com `Sitemap:` na **mesma origem** do `site`; sitemap na mesma origem, 200 e com todas as páginas do build | `site` definido e páginas existem: **obrigatórios** (ausência reprova). Sem `site`, pulados com aviso |
| `seo/seo` (404) | `404.html` com title e description | `src/pages/404.astro` existe |
| `security/headers` | cabeçalhos de `docs/security/headers.md`; com `PRODUCTION=1`, sem `x-robots-tag: noindex` | em cada PR, no preview público identificado pelo SHA, inclusive com zero páginas |
| `seo/regras.unit` | testes das próprias regras (origem do sitemap, robots, resolução do `site`), com casos bons e ruins; sem navegador | sempre (job "Testes das regras do gate") |
| `e2e/pendentes` | carrossel, lojas, WhatsApp, regressão visual | `test.fixme`: viram testes no PR de cada seção |

As páginas são descobertas no build (`dist/**/*.html`), então nenhum teste assume uma rota.

## Sem falso verde

- Teste sem o que testar é **pulado com motivo** (`test.skip` ou `test.fixme`), nunca passa vazio.
- O resumo do job lista cada motivo de skip e avisa quando nenhum teste rodou de fato.
- O job `QA gate` escreve no resumo e na anotação do PR que, com 0 páginas, Playwright, axe e Lighthouse **não foram avaliados**.
- Sem `retries`: teste instável aparece vermelho e não é aprovado.

## Segurança no CI

O build varre os arquivos de `dist/` e relata arquivo, linha e regra. Uma ocorrência ou falha de leitura reprova. O job unitário executa `npm audit --prefix tests --include=dev --audit-level=high` para cobrir as ferramentas do runner.

O job de cabeçalhos espera o status de deploy do SHA do PR e obtém o alias do check publicado pelo app Vercel. Rejeita origens fora do projeto e da equipe e redirecionamentos. O alias é de branch e pode mudar com um novo push. O CI cancela a execução anterior e reconfere o SHA do PR depois das requisições. Falha de deploy, timeout e cabeçalho incorreto bloqueiam o gate. A consulta ao GitHub usa somente as permissões de leitura do token temporário do runner.

O teste compara os sete cabeçalhos com `docs/security/headers.md` na home, nas páginas internas do build e em uma rota inexistente. Confere o status, as nove permissões, a CSP do cabeçalho e a política do HTML de sucesso. A API ainda não existe. Sua rota e contrato entram com a implementação. No disparo manual sem PR, o job do preview aparece como não aplicável.

Sem páginas, apenas `PRE_LAUNCH=1` admite o resultado com aviso. Com páginas, o gate exige sucesso explícito de Playwright e Lighthouse. Em todo PR também exige sucesso do build, do job unitário e dos cabeçalhos.

Para repetir a verificação de um preview com página, rode em `tests/`:

```bash
BASE_URL=https://<preview>.vercel.app CHECK_HEADERS=1 EXPECT_PAGES=true npx playwright test security/headers.spec.ts --project=chromium-desktop
```

## noindex temporário (modo pré-lançamento)

Enquanto o layout tiver `noindex` de propósito (decisão do Orquestrador, até o lançamento):

- **Playwright:** o teste só **anota um aviso**. Com `PRODUCTION=1` ele passa a reprovar `noindex` no HTML, na 404 e no cabeçalho `x-robots-tag`.
- **Lighthouse:** `PRE_LAUNCH=1` (definido em `env:` do `qa.yml`) **exclui só a auditoria `is-crawlable`** da coleta (`skipAudits` em `lighthouserc.cjs`). Ela deixa de entrar na nota agregada, e SEO continua exigindo **1,0** para todo o resto (description, canonical, `lang`, links, robots.txt). Desligar a asserção sozinha não bastaria, porque a auditoria continuaria derrubando a nota (63 com `noindex`, 100 sem).
- **No lançamento:** remover `PRE_LAUNCH` do `qa.yml` (junto com o `noindex` do layout). A auditoria volta sozinha e `noindex` passa a reprovar. Conferir também o `X-Robots-Tag` da URL de produção: `BASE_URL=<produção> PRODUCTION_ORIGIN=<produção> CHECK_HEADERS=1 PRODUCTION=1`.

## Como o `site` é resolvido

O teste carrega a configuração do Astro (`astro.config.*`) e decide pelo **objeto exportado**, não por texto: vale `site: process.env.SITE_URL`, `const site = ...; export default { site }`, spread, chave entre aspas, config como função (inclusive assíncrona) e qualquer outra forma.

- Sem arquivo de configuração, ou objeto **sem** a chave `site`: domínio PENDENTE, testes pulados com aviso.
- Chave `site` presente com valor `undefined`, `null`, vazio ou que não é URL http(s): a pipeline **reprova**, nunca pula.
- Configuração que existe e não carrega, ou sem `export default`: **reprova**.
- Se o `site` vier de variável de ambiente, ela precisa existir no ambiente dos testes: acrescente-a em `env:` do `qa.yml` (pasta do QA).

## Como o sitemap é conferido

- Cada linha `Sitemap:` do `robots.txt` precisa ter a **mesma origem** do `site` (esquema, host e porta); URL relativa, `www` diferente e `host.outro.example` reprovam.
- O sitemap é lido pela **estrutura do XML**: num `<sitemapindex>`, todo `<sitemap>` é filho, seja `.xml`, `.xml.gz` ou sem extensão. A origem de cada filho, de filhos de filhos (até 3 níveis) e de cada `<loc>` de página é conferida **antes** de buscar o arquivo. Ciclo, XML que não é sitemap, `<loc>` fora de `<sitemap>`/`<url>` e entrada sem `<loc>` reprovam.
- `.gz` é descompactado pela assinatura do arquivo. Redirecionamento do `robots.txt` ou do sitemap reprova.
- As regras têm testes próprios em `seo/regras.unit.spec.ts`, com o caso bom e o caso ruim de cada variação.
