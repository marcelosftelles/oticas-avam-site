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
| `security/headers` | cabeçalhos de `docs/security/headers.md`; com `PRODUCTION=1`, sem `x-robots-tag: noindex` | `BASE_URL` (preview da Vercel) e `CHECK_HEADERS=1` |
| `seo/regras.unit` | testes das próprias regras (origem do sitemap, robots, resolução do `site`), com casos bons e ruins; sem navegador | sempre (job "Testes das regras do gate") |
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

## noindex temporário

Enquanto o layout tiver `noindex` de propósito (decisão do Orquestrador, até o lançamento), o teste só **anota um aviso**. Com `PRODUCTION=1` ele passa a reprovar `noindex` no HTML, na 404 e no cabeçalho `x-robots-tag`. O Lighthouse reprova SEO enquanto houver `noindex`; isso é esperado até o lançamento.

## Como o `site` é resolvido

O teste importa o `astro.config.mjs` e lê o valor **efetivo** de `site`, igual ao build. Assim `site: process.env.SITE_URL` vale o que a variável tiver na hora.

- Sem a chave `site` na configuração: domínio PENDENTE, testes pulados com aviso.
- Com a chave `site`, mas valor vazio, inválido ou configuração que não carrega: a pipeline **reprova**, nunca pula.
- Se o `site` vier de variável de ambiente, ela precisa existir no ambiente dos testes: acrescente-a em `env:` do `qa.yml` (pasta do QA).
