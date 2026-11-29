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
| `e2e/smoke` | status 200, `lang`, sem erro de console, sem 4xx/5xx, sem rolagem horizontal, sem requisição a terceiros, 404 | existe página em `src/pages/` |
| `e2e/links` | `https`, `rel="noopener noreferrer"` em `_blank`, `tel:` e `wa.me` no padrão, sem encurtador, link interno sem quebra | existe página |
| `a11y/axe` | axe WCAG 2.2 AA: serious e critical reprovam; moderate e minor ficam anotados | existe página |
| `seo/seo` | um `h1`, title, description, JSON-LD com JSON válido | existe página |
| `seo/seo` (canonical) | canonical absoluto | `site` definido em `astro.config.mjs` |
| `seo/seo` (robots, sitemap) | respondem 200 | `public/robots.txt` e sitemap existem no build |
| `security/headers` | cabeçalhos de `docs/security/headers.md` | `BASE_URL` (preview da Vercel) e `CHECK_HEADERS=1` |
| `e2e/pendentes` | carrossel, lojas, WhatsApp, regressão visual | `test.fixme`: viram testes no PR de cada seção |

As páginas são descobertas no build (`dist/**/*.html`), então nenhum teste assume uma rota.

## Sem falso verde

- Teste sem o que testar é **pulado com motivo** (`test.skip` ou `test.fixme`), nunca passa vazio.
- O resumo do job lista cada motivo de skip e avisa quando nenhum teste rodou de fato.
- O job `QA gate` escreve no resumo e na anotação do PR que, com 0 páginas, Playwright, axe e Lighthouse **não foram avaliados**.
- Sem `retries`: teste instável aparece vermelho e não é aprovado.

## Contra o preview da Vercel (depois da issue #3)

```bash
BASE_URL=https://<preview>.vercel.app CHECK_HEADERS=1 npx playwright test
```
