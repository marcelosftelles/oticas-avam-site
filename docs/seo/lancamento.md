# SEO técnico: como ativar no lançamento

Estado atual (pré-lançamento): indexação **bloqueada** de propósito. Nada abaixo deve ser feito sem a liberação do Celo e sem o domínio oficial (decisão 13, `PENDENTE`).

## O que já está pronto

| Item | Onde | Estado |
|---|---|---|
| Title, description, canonical e Open Graph | `src/layouts/BaseLayout.astro` | Ativos. Sem `site`, o canonical usa o endereço do deploy |
| `noindex, nofollow` | `blockIndexing` em `BaseLayout.astro` | **Ativo** |
| JSON-LD (`Organization` + um `Optician` por loja) | `src/components/seo/` (`structuredData.ts`, `StructuredData.astro`) | Ativo na home; lê `src/data/` |
| `robots.txt` | `public/robots.txt` | `Disallow: /` (bloqueia tudo) |
| Sitemap | — | **Não gerado**: exige `site`; não criamos URL absoluta inventada |

## JSON-LD: o que entra e o que fica de fora

- Entra: nome, razão social (quando preenchida em `legal.legalName`), CNPJ (`taxID`), `sameAs` com Instagram e TikTok, `contactPoint` com o WhatsApp do site, e por loja: nome, endereço (rua e número, cidade, UF, país) e área de atuação (Boa Vista, Recife).
- Omitido enquanto `null` em `src/data/`: telefone, CEP, horário por dia, coordenadas. Preencher o dado no JSON basta; o builder passa a emitir o campo.
- Sem `site`: sem `url`, `logo` nem `@id` absoluto. Com `site`, `url` e `@id` ficam absolutos (`https://<domínio>/#manoel-borba-33`).
- Nunca entram avaliações, nota (`AggregateRating`), marcas como "revendedor autorizado" nem depoimentos.
- Quando o Perfil da Empresa no Google existir, nome, endereço, telefone e horário devem ser idênticos aos de `lojas.json` (NAP).

## Como ativar (ordem)

1. **Domínio.** O Celo confirma o domínio oficial e se é com ou sem `www`.
   **Religar os deploys da Vercel** (Backend, decisão 21): sem isso, nada do que está abaixo chega à produção. Passo a passo em `docs/deploy.md` ("Como religar"): PR que remove `"git": { "deploymentEnabled": false }` do `vercel.json`, depois conferir o plano da Vercel (Hobby, limite de deploys) e a liberação do Celo.
2. **`site` no `astro.config.mjs`** (Backend): `site: "https://<domínio>"`. O `BaseLayout` passa a usar `Astro.site` no canonical e no `og:url`, e o JSON-LD ganha `url` e `@id` absolutos. Confira no HTML do build.
3. **Sitemap** (Backend, porque mexe em `package.json` e `astro.config.mjs`): `npx astro add sitemap`, com `integrations: [sitemap()]`. A [documentação oficial](https://docs.astro.build/en/guides/integrations-guide/sitemap/) diz que o build passa a gerar `sitemap-index.xml` e `sitemap-0.xml` e que a integração exige `site`. Páginas que não devem entrar (por exemplo, `/privacidade`, se ficar noindex) saem com a opção `filter`. Opcional: `<link rel="sitemap" href="/sitemap-index.xml">` no `<head>`.
4. **`robots.txt`** (SEO): trocar `public/robots.txt` por:

   ```
   User-agent: *
   Allow: /

   Sitemap: https://<domínio>/sitemap-index.xml
   ```

   A URL do `Sitemap:` deve ser da mesma origem do `site`; a pipeline do QA reprova domínio diferente.
5. **Remover o `noindex`** (Frontend): `blockIndexing = false` em `BaseLayout.astro`, junto com `PRE_LAUNCH` no CI (QA). Se algum cabeçalho `X-Robots-Tag: noindex` for adicionado ao `vercel.json`, o Backend o remove também (hoje só as prévias da Vercel o enviam). Fazer tudo no mesmo PR de lançamento, para a pipeline voltar a exigir nota 100 no Lighthouse.
6. Validar o JSON-LD do HTML publicado no [validador do schema.org](https://validator.schema.org/) e no [Teste de Resultados Eficientes do Google](https://search.google.com/test/rich-results).
7. Cadastrar o site no Google Search Console e enviar o sitemap (ação do Celo ou de quem ele indicar; este repositório não faz isso).

## Check-list de lançamento SEO

- [ ] Celo liberou o lançamento por escrito no canal.
- [ ] Deploys da Vercel religados (`docs/deploy.md`, "Como religar"): a produção tem o build novo, não o anterior à pausa.
- [ ] Domínio oficial definido; `site` no `astro.config.mjs`.
- [ ] Canonical e `og:url` com o domínio oficial (sem URL de branch ou de prévia).
- [ ] `noindex` removido da meta e do `PRE_LAUNCH` do CI (e de qualquer cabeçalho no `vercel.json`), no mesmo PR.
- [ ] `robots.txt` com `Allow: /` e `Sitemap:` do mesmo domínio; `https://<domínio>/robots.txt` responde 200.
- [ ] `sitemap-index.xml` e `sitemap-0.xml` respondem 200, com só URLs do domínio oficial e sem páginas noindex.
- [ ] Um único H1 por página; title com até ~60 e description com até ~155 caracteres.
- [ ] JSON-LD sem erro no validador do schema.org; nome, endereço e telefone iguais aos do Perfil da Empresa no Google.
- [ ] Dados `PENDENTE` revisados: telefone, CEP, horários e coordenadas por loja preenchidos só com confirmação do Celo.
- [ ] Imagem Open Graph 1200×630 abrindo no domínio oficial.
- [ ] `favicon.ico` e `/robots.txt` sem 404.
- [ ] Lighthouse com SEO 100 e sem a exclusão de `is-crawlable`.
- [ ] Sem avaliação, nota ou depoimento sem fonte confirmada.
- [ ] Fase 2: uma página por loja (proposta no mapa de SEO).
