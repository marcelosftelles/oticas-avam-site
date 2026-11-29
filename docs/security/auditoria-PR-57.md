# Gate de segurança do PR #57

**APROVADO** para `6e756892cb7c3320f2e2859a9fd53d203a2321d8` (logos das marcas, issue #13). Contagem: **0 críticos, 0 altos, 0 médios, 0 baixos novos (+1 baixo persistente da barra da Vercel), 3 informativos**.

## Verificações

- **Arquivos locais, sem hotlink**: 6 imagens em `/img/marcas/` servidas pelo próprio site (200, `nosniff`). 0 ocorrências de `essilorluxottica`, `ctfassets` ou `hoyavision` em `src/` e em `dist/`. Nenhum host novo no HTML; `img-src 'self' data:` inalterada.
- **WebP (5)**: assinatura RIFF/WEBP válida, 7 a 12 KB cada; sem URL, `<script>` ou metadados EXIF/XMP embutidos.
- **SVG (`hoya.svg`)**: 3 elementos `<path>` com `fill` fixo. Sem `<script>`, `on*=`, `href`/`xlink`, `<use>`, `<foreignObject>`, `<style>`, `<image>`, `url()`, `DOCTYPE` ou `ENTITY`. É carregado por `<img>`, onde o navegador não executa script de qualquer forma.
- **Origem**: `public/img/marcas/README.md` registra o endereço de origem de cada arquivo e a data (29/11/2026).
- **CSP/headers**: `astro.config.mjs`, `vercel.json` e dependências sem alteração. Cabeçalhos do preview, inclusive para `/img/marcas/*`, iguais aos de `main`. 0 `style=` e 0 `on*=` no HTML (a largura de cada logo vai por classe em `home.css`).
- `npm ci`, `npm audit` (0 vulnerabilidades) e `npm run build` passaram.

## Achados

| # | Sev. | Onde | Observação |
|---|------|------|------------|
| 1 | Baixo (persistente) | Preview | Barra da Vercel bloqueada pela CSP (PRs #34, #50, #55). Não afeta produção. |
| 2 | Info | `README.md` das marcas | A origem da Hoya é a página `hoyavision.com/br/` (SVG do cabeçalho), não o endereço do arquivo; as demais têm o endereço do arquivo. Não bloqueia. |
| 3 | Info | Marcas registradas | A autorização de uso das marcas é jurídica, não técnica, e o Celo a assume (decisão 9). Se um fornecedor pedir a retirada, basta apagar o arquivo e a entrada em `brandLogos.ts`; o texto da marca é o plano B. |
| 4 | Info | Imagens | O Zeiss foi convertido de JPG; o arquivo final é WebP. Nenhum metadado preservado. |

## Não verificado

Termos de uso das marcas (fora do escopo técnico) e a renderização visual dos logos em fundo claro e escuro (é do QA).
