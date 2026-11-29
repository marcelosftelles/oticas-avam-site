# Gate de segurança do PR #53

**APROVADO** para `6601d6d5f4612aff71f8d67c49eac12e7b75c845` (mapas das lojas, issue #14). Contagem: **0 críticos, 0 altos, 0 médios, 0 baixos novos (+1 baixo persistente da barra da Vercel no preview), 3 informativos**.

## Verificações

- **Nada de terceiro antes do clique**: no preview, antes do clique há 0 `<iframe>` e as únicas origens requisitadas são o próprio site e `vercel.live` (a barra do preview, achado persistente). Depois do clique em "Ver mapa" aparece `www.google.com`. No HTML estático há 0 `<iframe>`; as 3 URLs ficam em `data-store-map` dos botões.
- **URLs de embed**: as 3 começam com `https://www.google.com/maps/embed?pb=...`, sem parâmetro `key=` e sem chave de API. O `StoreMap` recebe a URL só de `StoreLocations.ts`, escrita no código (não vem de entrada do visitante).
- **Atributos do iframe** (conferidos no navegador depois do clique): `title="Mapa de <endereço>"`, `loading="lazy"`, `referrerpolicy="strict-origin-when-cross-origin"` (REQUISITOS.md §2, itens 4 e 7). O botão substitui a si mesmo pelo iframe, só um mapa por clique.
- **`sandbox` e `allow`**: o iframe não tem `sandbox` nem `allow`. Sem `allow`, nenhuma permissão é delegada ao Google, e o site já nega geolocalização e outras permissões na Permissions-Policy. O Google Maps embed precisa de `allow-scripts` e `allow-same-origin` para funcionar, e o frame já é de outra origem; um `sandbox` completo daria pouco ganho e arrisca quebrar o mapa. Avaliado e não exigido.
- **Links "Como chegar"**: 3 links `https://www.google.com/maps/dir/?api=1&destination=...` com `target="_blank"` e `rel="noopener noreferrer"`, sem chave de API nem rastreio.
- **CSP**: `astro.config.mjs`, `vercel.json` e dependências sem alteração no diff. A CSP efetiva do build é a de `main` (#50): `frame-src https://www.google.com` e nenhuma outra diretiva mudou. O script do botão (18 linhas, inline) está coberto por hash em `script-src`: o hash `kQpSm3Cm...` confere com o conteúdo do script. Nenhum `unsafe-inline`, 0 `style=` e 0 `on*=` no HTML.
- **Sem JavaScript**: o botão fica desabilitado até o script rodar e o link "Como chegar" continua funcionando.
- `npm ci`, `npm audit` (0 vulnerabilidades) e `npm run build` passaram.

## Achados

| # | Sev. | Onde | Observação |
|---|------|------|------------|
| 1 | Baixo (persistente) | Preview | Barra da Vercel (`vercel.live`) bloqueada pela CSP (PRs #34, #50, #55, #51, #57). Não afeta produção. |
| 2 | Info | LGPD | Depois do clique, o iframe do Google pode gravar cookies do Google no navegador do visitante. Como o clique é a escolha do visitante e o botão diz "Carregar Google Maps", o site não precisa de banner (REQUISITOS.md §4.5, item 9). A política de privacidade deve dizer isso antes do lançamento (REQUISITOS.md §4.5, item 5: Google só se o visitante clicar). |
| 3 | Info | `StoreLocations.ts` | As URLs de embed estão no componente, não em `src/data/lojas.json`, a fonte única. Sem risco; é manutenção (trocar de loja exige mexer em código). |
| 4 | Info | Acessibilidade | Foco vai para o iframe após o clique; o texto "Carregar Google Maps" informa o terceiro. Nada a corrigir. |

## Não verificado

O conteúdo interno do mapa (o Google controla o que o iframe carrega) e os cookies que o Google grava; a verificação foi só do lado do site.
