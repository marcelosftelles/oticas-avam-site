// Busca nota e avaliações do Google das lojas (Places API (New), Place Details) ANTES do build do Astro.
//
// - Roda só no build (nunca no navegador). A chave vem de GOOGLE_PLACES_API_KEY (painel da Vercel,
//   sem prefixo PUBLIC_), vai no cabeçalho X-Goog-Api-Key e nunca é impressa nem gravada.
// - O texto das avaliações é gravado exatamente como o Google entrega (sem edição). Veja
//   docs/avaliacoes/regras-google.md.
// - Nunca derruba o build: qualquer falha grava um arquivo vazio e sai com código 0. Sem dados,
//   a home mostra só o link "Ver avaliações no Google" de cada loja.
// Contrato dos dados: docs/avaliacoes/regras-google.md

import { mkdir, readFile, rm, writeFile } from "node:fs/promises";

const STORES_JSON = new URL("../src/data/lojas.json", import.meta.url);
const GENERATED_JSON = new URL("../src/data/avaliacoes.generated.json", import.meta.url);
const AVATAR_DIR = new URL("../public/img/avaliacoes/", import.meta.url);
const PUBLIC_PREFIX = "/img/avaliacoes/";

const MAX_REVIEWS = 5; // o Google devolve no máximo 5 por lugar
const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const AVATAR_SIZE = 96;
const TIMEOUT_MS = 15_000;
const LANGUAGE = "pt-BR";
const FIELD_MASK = "id,rating,userRatingCount,reviews,googleMapsUri";
const FIELD_MASK_WITH_LINKS = `${FIELD_MASK},googleMapsLinks`;

// GOOGLE_PLACES_API_BASE só é aceito apontando para 127.0.0.1 (teste local com servidor falso).
const testBase = /^http:\/\/127\.0\.0\.1:\d+$/.test(process.env.GOOGLE_PLACES_API_BASE ?? "")
  ? process.env.GOOGLE_PLACES_API_BASE
  : null;
const API_BASE = testBase ?? "https://places.googleapis.com";

const log = (message) => console.log(`[avaliacoes] ${message}`);

async function writeData(stores) {
  await writeFile(GENERATED_JSON, JSON.stringify({ generatedAt: new Date().toISOString(), stores }, null, 2) + "\n");
}

async function fallback(reason) {
  await rm(AVATAR_DIR, { recursive: true, force: true });
  await writeData({});
  log(`sem avaliações (${reason}); a home mostrará só "Ver avaliações no Google".`);
}

// Nunca registra o corpo da resposta nem o cabeçalho com a chave.
async function placeDetails(placeId, mask, key) {
  const url = new URL(`/v1/places/${placeId}`, API_BASE);
  url.searchParams.set("languageCode", LANGUAGE);
  const response = await fetch(url, {
    headers: { "X-Goog-Api-Key": key, "X-Goog-FieldMask": mask },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    redirect: "error",
  });
  let body = null;
  try {
    body = await response.json();
  } catch {
    // corpo que não é JSON: tratado como erro
  }
  return { ok: response.ok, status: response.status, body };
}

const GOOGLE_HOSTS = new Set(["www.google.com", "google.com", "maps.google.com"]);

function googleUrl(value) {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && GOOGLE_HOSTS.has(url.hostname) ? url.href : null;
  } catch {
    return null;
  }
}

const isAvatarHost = (url) =>
  (url.protocol === "https:" && url.hostname.endsWith(".googleusercontent.com")) ||
  (testBase !== null && url.origin === testBase);

async function downloadAvatar(rawUrl, sharp) {
  let url;
  try {
    url = new URL(rawUrl);
  } catch {
    return null;
  }
  if (!isAvatarHost(url)) return null;
  const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS), redirect: "error" });
  if (!response.ok || !(response.headers.get("content-type") ?? "").startsWith("image/")) return null;
  if (Number(response.headers.get("content-length") ?? 0) > MAX_IMAGE_BYTES) return null;
  const bytes = Buffer.from(await response.arrayBuffer());
  if (bytes.length > MAX_IMAGE_BYTES) return null;
  return sharp(bytes).resize(AVATAR_SIZE, AVATAR_SIZE, { fit: "cover" }).webp({ quality: 80 }).toBuffer();
}

async function mapReview(review, storeId, index, sharp) {
  const rating = Number(review?.rating);
  const author = review?.authorAttribution;
  if (!(rating >= 1 && rating <= 5) || typeof author?.displayName !== "string" || !author.displayName) return null;

  // Texto original do autor, sem edição. Se não houver originalText, o texto que o Google entregou.
  const original = review.originalText ?? review.text;
  let avatar = null;
  if (typeof author.photoUri === "string") {
    try {
      const data = await downloadAvatar(author.photoUri, sharp);
      if (data) {
        const name = `${storeId}-${index}.webp`;
        await writeFile(new URL(name, AVATAR_DIR), data);
        avatar = `${PUBLIC_PREFIX}${name}`;
      }
    } catch {
      // sem avatar: o nome do autor continua sendo exibido
    }
  }
  return {
    authorName: author.displayName,
    authorUri: googleUrl(author.uri),
    avatar,
    rating,
    text: typeof original?.text === "string" && original.text ? original.text : null,
    language: typeof original?.languageCode === "string" ? original.languageCode : null,
    relativeTime: typeof review.relativePublishTimeDescription === "string" ? review.relativePublishTimeDescription : null,
    publishTime: typeof review.publishTime === "string" ? review.publishTime : null,
    reviewUri: googleUrl(review.googleMapsUri),
    flagUri: googleUrl(review.flagContentUri),
  };
}

async function main() {
  const key = process.env.GOOGLE_PLACES_API_KEY?.trim();
  if (!key) {
    await fallback("GOOGLE_PLACES_API_KEY não definido");
    return;
  }
  const stores = JSON.parse(await readFile(STORES_JSON, "utf8")).filter(
    (store) => typeof store.googlePlaceId === "string" && /^[\w-]{10,}$/.test(store.googlePlaceId),
  );
  if (stores.length === 0) {
    await fallback("nenhuma loja com googlePlaceId em src/data/lojas.json (PENDENTE)");
    return;
  }

  const { default: sharp } = await import("sharp");
  await rm(AVATAR_DIR, { recursive: true, force: true });
  await mkdir(AVATAR_DIR, { recursive: true });

  const result = {};
  const failures = [];
  for (const store of stores) {
    try {
      let response = await placeDetails(store.googlePlaceId, FIELD_MASK_WITH_LINKS, key);
      if (response.status === 400) {
        // googleMapsLinks pode não estar disponível: repete sem ele.
        response = await placeDetails(store.googlePlaceId, FIELD_MASK, key);
      }
      const place = response.body;
      if (!response.ok || typeof place !== "object" || place === null) {
        failures.push(`${store.id}: HTTP ${response.status}${response.body?.error?.status ? ` ${response.body.error.status}` : ""}`);
        continue;
      }
      const reviews = [];
      for (const review of Array.isArray(place.reviews) ? place.reviews.slice(0, MAX_REVIEWS) : []) {
        const mapped = await mapReview(review, store.id, reviews.length, sharp);
        if (mapped) reviews.push(mapped);
      }
      const rating = Number(place.rating);
      const count = Number(place.userRatingCount);
      result[store.id] = {
        rating: rating >= 1 && rating <= 5 ? rating : null,
        ratingCount: Number.isInteger(count) && count >= 0 ? count : null,
        mapsUri: googleUrl(place.googleMapsLinks?.reviewsUri) ?? googleUrl(place.googleMapsUri),
        reviews,
      };
    } catch (error) {
      failures.push(`${store.id}: ${error?.name ?? "erro"}`);
    }
  }

  if (Object.keys(result).length === 0) {
    await fallback(`falhou em todas as lojas (${failures.join("; ")}); chave inválida, API não ativada ou cota?`);
    return;
  }
  await writeData(result);
  log(`${Object.keys(result).length} loja(s) gravadas${failures.length ? `; falhas: ${failures.join("; ")}` : ""}.`);
}

try {
  await main();
} catch (error) {
  try {
    await fallback(`erro inesperado (${error?.name ?? "erro"})`);
  } catch {
    console.warn("[avaliacoes] não foi possível gravar o fallback; o build segue.");
  }
}
process.exit(0);
