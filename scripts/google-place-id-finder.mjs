// Ajuda manual (nunca roda no build): lista candidatos de Place ID para as lojas de src/data/lojas.json.
// Uso: GOOGLE_PLACES_API_KEY=... npm run places:find
// Text Search (New) com a máscara places.id (IDs Only) não é cobrado; os outros campos pedidos aqui
// (nome e endereço) podem entrar em outro SKU. Confira o preço no guia antes de rodar.
// CONFIRA cada resultado no Google Maps antes de colar em lojas.json: um ID errado publicaria as
// avaliações de outro lugar. Este script não altera nenhum arquivo.

import { readFile } from "node:fs/promises";

const key = process.env.GOOGLE_PLACES_API_KEY?.trim();
if (!key) {
  console.error("Defina GOOGLE_PLACES_API_KEY (variável de ambiente ou .env).");
  process.exit(1);
}

const stores = JSON.parse(await readFile(new URL("../src/data/lojas.json", import.meta.url), "utf8"));
for (const store of stores) {
  const { address } = store;
  const query = `Óticas AVAM, ${address.street}, ${address.number}, ${address.neighborhood}, ${address.city} - ${address.state}`;
  const response = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": key,
      "X-Goog-FieldMask": "places.id,places.displayName,places.formattedAddress",
    },
    body: JSON.stringify({ textQuery: query, languageCode: "pt-BR", pageSize: 3 }),
    signal: AbortSignal.timeout(15_000),
  });
  console.log(`\n${store.id}: ${query}`);
  if (!response.ok) {
    console.log(`  HTTP ${response.status}`);
    continue;
  }
  const { places = [] } = await response.json();
  for (const place of places) {
    console.log(`  ${place.id}  |  ${place.displayName?.text ?? "?"}  |  ${place.formattedAddress ?? "?"}`);
  }
  if (places.length === 0) console.log("  nenhum resultado");
}
console.log('\nCole o ID escolhido em "googlePlaceId" de src/data/lojas.json depois de conferir no Google Maps.');
