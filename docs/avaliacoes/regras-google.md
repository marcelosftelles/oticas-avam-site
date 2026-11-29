# Avaliações do Google: contrato, regras de exibição e riscos (#15)

Decisão do Celo (29/11/2026): nota e avaliações das 3 lojas pelo modo automático, com a API oficial do Google (Places API (New), Place Details). Guia para o Celo: [GUIA-CELO.md](GUIA-CELO.md). Exceção registrada em `docs/security/REQUISITOS.md` §2: só no build, chave em variável de ambiente sem `PUBLIC_`, sem widget nem script de terceiros no navegador.

## Como funciona

1. `npm run build` roda `scripts/google-reviews-sync.mjs` e depois `astro build`.
2. O script lê `GOOGLE_PLACES_API_KEY` e o campo `googlePlaceId` de cada loja em `src/data/lojas.json`. Sem chave, sem Place ID (`null`, **PENDENTE**) ou com qualquer falha, grava um arquivo vazio e sai com código 0: **o build nunca quebra**. A home mostra então só "Ver avaliações no Google" por loja.
3. Chamada: `GET https://places.googleapis.com/v1/places/PLACE_ID?languageCode=pt-BR`, com a chave no cabeçalho `X-Goog-Api-Key` (nunca na URL) e `X-Goog-FieldMask: id,rating,userRatingCount,reviews,googleMapsUri,googleMapsLinks`. Se a API recusar `googleMapsLinks` (HTTP 400), repete sem ele.
4. Guarda nota, total e até 5 avaliações (limite da API) em `src/data/avaliacoes.generated.json`. A foto do autor é baixada de `*.googleusercontent.com`, reduzida a 96 x 96 WebP e servida de `public/img/avaliacoes/`. Os dois caminhos estão no `.gitignore`. Nenhum domínio novo na CSP.
5. O script não imprime a chave, a URL nem o corpo das respostas. Links só para `www.google.com`, `google.com` e `maps.google.com`.
6. `npm run places:find` (manual, nunca no build) lista candidatos de Place ID para conferência. Ele não altera arquivos.

## Dados para o Frontend

```ts
import { getGoogleReviews } from "../data/avaliacoes";
const { generatedAt, stores } = getGoogleReviews(); // nunca lança erro; funciona sem o arquivo gerado
```

| Campo | Tipo | Observação |
|---|---|---|
| `generatedAt` | string ou null | data da consulta ao Google; mostrar "Consultadas em ..." |
| `stores[].storeId`, `label` | string | `label` é o endereço (todas as lojas se chamam "Óticas AVAM") |
| `stores[].status` | `"ok"` ou `"fallback"` | `"fallback"`: só o link |
| `stores[].rating`, `ratingCount` | number ou null | nota de 1 a 5 e total de avaliações |
| `stores[].mapsUrl` | string | sempre preenchido: "Ver todas no Google" (ok) ou busca da ficha no Google Maps (fallback) |
| `stores[].reviews[]` (até 5) | lista | vazia no fallback |
| `reviews[].authorName` | string | obrigatório exibir |
| `reviews[].authorUri` | string ou null | perfil do autor: link no nome |
| `reviews[].avatar` | string ou null | foto local 96 x 96 |
| `reviews[].rating` | number | 1 a 5 |
| `reviews[].text`, `language` | string ou null | texto original do autor, **sem edição**; usar `lang={language}`; só texto puro (nunca `set:html`) |
| `reviews[].relativeTime` | string ou null | "há 2 semanas" |
| `reviews[].reviewUri` | string ou null | a avaliação no Google Maps |
| `reviews[].flagUri` | string ou null | "Denunciar" |

Componente mínimo: `src/components/GoogleReviews.astro`, incluído na home antes do FAQ. O Frontend pode refinar o visual, mantendo os dados, a atribuição e o fallback.

## Regras de exibição do Google

Fonte: [Places API Policies](https://developers.google.com/maps/documentation/places/web-service/policies) (lida em 29/11/2026; a página não mostra data de atualização).

- **Atribuição:** logo do Google Maps sempre que possível; onde o espaço é curto, o texto "Google Maps" é aceito. Não modificar o logo. Posicionar perto do topo ou do fim do conteúdo, no mesmo contêiner. O componente usa o texto "Google Maps" no rodapé da seção.
- **Autor:** sempre creditar o autor das avaliações (nome, foto e link do perfil). Se o espaço for curto, o mínimo exigido é a foto. O componente mostra foto, nome com link e nota.
- **Acesso à fonte:** o visitante deve poder abrir cada avaliação no Google Maps (`reviewUri`). O componente tem "Ver no Google Maps".
- **Ordem e filtros:** por padrão, o Google ordena por relevância; incluir aviso. O componente diz "na ordem de relevância definida pelo Google".
- **Recomendados:** tempo relativo (`relativeTime`), link para denunciar (`flagUri`), e aviso de tradução. O script pede `languageCode=pt-BR` mas grava o `originalText`, no idioma do autor, com o atributo `lang`.
- **Texto das avaliações:** não editar, resumir nem cortar (a página de políticas não traz uma cláusula explícita sobre alteração do texto; seguimos o mais seguro). A formatação visual do CSS (quebras de linha) não altera o texto guardado.
- **Resumo por IA (`reviewSummary`):** não usado. Se um dia for, exige o `disclosureText` sem alteração e o link `reviewSummary.reviewsUri`.
- **Cache:** o Place ID pode ser guardado indefinidamente. Latitude e longitude só por até 30 dias corridos.

## Riscos e pendências (decisão do Celo e do Security)

1. **Guardar avaliações no site (risco médio, não resolvido).** A página de políticas diz que não se pode "copy and save business names, addresses, or user reviews" fora do que os Service Specific Terms permitem. O build grava o texto e a foto das avaliações no HTML e em arquivos do site, até o próximo build. Não consegui ler os Service Specific Terms (a página [cloud.google.com/maps-platform/terms/maps-service-terms](https://cloud.google.com/maps-platform/terms/maps-service-terms) veio sem corpo; uma busca só mostrou place ID e latitude/longitude como permitidos para cache) e **não confirmei** se avaliações podem ser guardadas dessa forma. Alternativas, se o Security ou o Celo preferirem não correr o risco: (a) mostrar só nota, total e o link "Ver todas no Google"; (b) texto estático escolhido e autorizado pelo Celo (opção original da REQUISITOS §2), sem chamada à API. Os dados já permitem (a): basta o Frontend não renderizar `reviews`.
2. **Place IDs das 3 lojas: `PENDENTE`.** O campo `googlePlaceId` existe em `lojas.json` com `null`. Não dá para obter sem chave (os links do mapa trazem outro identificador, que não é Place ID). Com a chave, o Celo (ou o time) roda `npm run places:find` e confere cada candidato no Google Maps antes de colar: um ID errado publicaria avaliações de outro lugar.
3. **Campos não confirmados na documentação:** `googleMapsLinks.reviewsUri` (documentado em [Link to Google Maps](https://developers.google.com/maps/documentation/places/web-service/maps-links), descrito como prévia), `flagContentUri` e `authorAttribution.uri/photoUri` não apareciam no trecho que li da página Place Details. O script tolera a ausência de cada um. Se a API recusar `googleMapsLinks`, ele repete sem o campo.
4. **Cobrança:** pedir `reviews` aciona o SKU Place Details Enterprise + Atmosphere (ver o guia).
5. **Testado só com servidor falso** (127.0.0.1). Nenhuma chamada real ao Google.
