# Feed do Instagram: contrato e funcionamento (#47)

Decisão 15 do Celo: feed automático de @oticasavam pela API oficial da Meta (Instagram API with Instagram Login). Guia para o Celo: [GUIA-CELO.md](GUIA-CELO.md).

## Como funciona

1. `npm run build` roda `scripts/instagram-sync.mjs` e depois `astro build`.
2. O script lê `INSTAGRAM_ACCESS_TOKEN` (variável da Vercel, sem `PUBLIC_`). Sem token, ou com qualquer falha (HTTP, rede, token expirado, imagem inválida), grava um feed vazio e sai com código 0: **o build nunca quebra**.
3. Com token: `GET https://graph.instagram.com/me/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink,timestamp&limit=12`. Se a API recusar `caption` (HTTP 400), repete sem ele. Guarda até 6 posts (imagem, carrossel pela capa e vídeo pela miniatura).
4. As imagens são baixadas, convertidas para WebP de até 720 px de largura (`sharp`) e gravadas em `public/img/instagram/<id>.webp`. O site serve tudo do próprio domínio.
5. Os dados vão para `src/data/instagram.generated.json`. Os dois caminhos estão no `.gitignore`: não entram no git.
6. Depois de um build bem-sucedido, o script chama `refresh_access_token` para estender o token por mais 60 dias. Por isso, enquanto houver build periódico, o token não vence.
7. Atualização: `.github/workflows/rebuild-instagram.yml` chama um Deploy Hook da Vercel a cada 6 horas (cabe no plano Hobby; cerca de 4 deploys por dia).

## Segurança

- Token só no ambiente de build da Vercel. O script nunca imprime a URL, o token nem o corpo das respostas.
- Nenhum script da Meta na página. Nenhuma requisição à Meta no navegador. Sem mudança na CSP: `img-src 'self' data:` já cobre as imagens locais.
- Imagens só são baixadas de `*.cdninstagram.com` e `*.fbcdn.net` via HTTPS, até 8 MB, com `content-type` de imagem e sem redirecionamentos. Links só para `https://www.instagram.com/(p|reel|tv)/...`.
- Legenda e texto alternativo são texto puro: o Astro escapa na renderização. Nunca use `set:html` com esses campos.
- O workflow do GitHub só chama o Deploy Hook (secret `VERCEL_DEPLOY_HOOK_URL`), sem actions de terceiros e com `permissions: {}`.

## Dados para o Frontend

```ts
import { getInstagramFeed } from "../data/instagram";
const feed = getInstagramFeed(); // nunca lança erro; funciona sem o arquivo gerado
```

| Campo | Tipo | Observação |
|---|---|---|
| `status` | `"ok"` ou `"fallback"` | `"fallback"`: mostrar só "Siga no Instagram" |
| `profileUrl` | string | vem de `src/data/empresa.json` |
| `handle` | string | `@oticasavam` |
| `generatedAt` | string ou null | ISO 8601 do último build |
| `posts[]` (até 6) | lista | vazia quando `status` é `"fallback"` |
| `posts[].id` | string | numérico |
| `posts[].permalink` | string | link da publicação; abrir com `rel="noopener noreferrer"` |
| `posts[].mediaType` | `"IMAGE"`, `"CAROUSEL_ALBUM"` ou `"VIDEO"` | vídeo aparece pela miniatura |
| `posts[].timestamp` | string ou null | ISO 8601 |
| `posts[].caption` | string ou null | até 280 caracteres |
| `posts[].alt` | string | texto alternativo pronto (até 120 caracteres da legenda, ou texto padrão) |
| `posts[].image` | `{ src, width, height }` | `src` local (`/img/instagram/<id>.webp`); use `width` e `height` no `<img>` para evitar salto de layout |

Componente mínimo: `src/components/InstagramFeed.astro` (já incluído na home, antes de Contato). O Frontend pode trocar o visual livremente, mantendo os dados e o fallback.

## Operação

- Teste local: `INSTAGRAM_ACCESS_TOKEN=... npm run instagram:sync` (ou um `.env`, ignorado pelo git) e depois `npm run build`.
- Log do build: linhas `[instagram] ...`. "sem feed (...)" mostra o motivo sem expor segredo. `HTTP 400/401, código 190` indica token inválido ou expirado.
- `INSTAGRAM_API_BASE` só é aceito com `http://127.0.0.1:<porta>` (servidor falso de teste); qualquer outro valor é ignorado.

## O que a documentação da Meta não esclarece (conferir na primeira conexão real)

- Se `refresh_access_token` devolve o mesmo texto de token ou um novo. Se vier diferente, o build avisa "a Meta devolveu um token diferente" e o Celo precisa colar o novo token na Vercel.
- Se `caption` é entregue neste tipo de acesso (a tabela de campos diz "Facebook Login only"). Sem legenda, o `alt` usa o texto padrão.
- Se `media_url` de carrossel vem na capa. Se faltar, o post é ignorado.
- Fontes: developers.facebook.com/docs/instagram-platform (visão geral, Get Started, Business Login, referência IG Media), consultadas em 29/11/2026. A integração foi testada só contra um servidor falso: ainda não houve chamada real à Meta.
