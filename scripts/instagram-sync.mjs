// Busca os posts recentes do Instagram (API oficial da Meta) ANTES do build do Astro.
//
// - Roda só no build (nunca no navegador). O token vem de INSTAGRAM_ACCESS_TOKEN
//   (painel da Vercel, sem prefixo PUBLIC_) e nunca é impresso nem gravado.
// - Baixa as imagens e as serve do próprio site (public/img/instagram/), sem hotlink.
// - Nunca derruba o build: qualquer falha grava um feed vazio e sai com código 0.
//   Feed vazio faz a home mostrar só o "Siga no Instagram".
// Contrato dos dados: docs/instagram/feed.md

import { mkdir, rm, writeFile } from "node:fs/promises";

const GENERATED_JSON = new URL("../src/data/instagram.generated.json", import.meta.url);
const IMAGE_DIR = new URL("../public/img/instagram/", import.meta.url);
const PUBLIC_PREFIX = "/img/instagram/";

const MAX_POSTS = 6;
const REQUEST_LIMIT = 12; // pede mais do que mostra, para pular vídeos sem miniatura
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const IMAGE_WIDTH = 720;
const TIMEOUT_MS = 15_000;
const FIELDS = ["id", "caption", "media_type", "media_url", "thumbnail_url", "permalink", "timestamp"];

// INSTAGRAM_API_BASE só é aceito apontando para 127.0.0.1 (teste local com servidor falso).
const testBase = /^http:\/\/127\.0\.0\.1:\d+$/.test(process.env.INSTAGRAM_API_BASE ?? "")
  ? process.env.INSTAGRAM_API_BASE
  : null;
const API_BASE = testBase ?? "https://graph.instagram.com";

const log = (message) => console.log(`[instagram] ${message}`);

async function writeFeed(posts) {
  await writeFile(GENERATED_JSON, JSON.stringify({ generatedAt: new Date().toISOString(), posts }, null, 2) + "\n");
}

async function fallback(reason) {
  await rm(IMAGE_DIR, { recursive: true, force: true });
  await writeFeed([]);
  log(`sem feed (${reason}); a home mostrará só "Siga no Instagram".`);
}

// Nunca registra a URL (ela carrega o token) nem o corpo da resposta.
async function graphGet(path, params, token) {
  const url = new URL(path, API_BASE);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  url.searchParams.set("access_token", token);
  const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS), redirect: "error" });
  let body = null;
  try {
    body = await response.json();
  } catch {
    // corpo que não é JSON: tratado como erro abaixo
  }
  return { ok: response.ok, status: response.status, body };
}

const isAllowedImageHost = (url) =>
  url.protocol === "https:" && (url.hostname.endsWith(".cdninstagram.com") || url.hostname.endsWith(".fbcdn.net"))
  || (testBase !== null && url.origin === testBase);

const isInstagramPermalink = (value) =>
  /^https:\/\/www\.instagram\.com\/(p|reel|tv)\/[\w-]+\/?$/.test(value);

function pickImageUrl(item) {
  if (item.media_type === "IMAGE" || item.media_type === "CAROUSEL_ALBUM") return item.media_url ?? item.thumbnail_url;
  if (item.media_type === "VIDEO") return item.thumbnail_url;
  return undefined;
}

function cleanText(value, limit) {
  if (typeof value !== "string") return null;
  const text = value.replace(/\s+/g, " ").trim();
  if (!text) return null;
  return text.length > limit ? `${text.slice(0, limit - 1).trimEnd()}…` : text;
}

async function downloadImage(rawUrl, sharp) {
  let url;
  try {
    url = new URL(rawUrl);
  } catch {
    return null;
  }
  if (!isAllowedImageHost(url)) return null;

  const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS), redirect: "error" });
  if (!response.ok) return null;
  if (!(response.headers.get("content-type") ?? "").startsWith("image/")) return null;
  const declared = Number(response.headers.get("content-length") ?? 0);
  if (declared > MAX_IMAGE_BYTES) return null;
  const bytes = Buffer.from(await response.arrayBuffer());
  if (bytes.length > MAX_IMAGE_BYTES) return null;

  const { data, info } = await sharp(bytes)
    .rotate()
    .resize({ width: IMAGE_WIDTH, withoutEnlargement: true })
    .webp({ quality: 78 })
    .toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
}

// Renovação automática: a cada build bem-sucedido, tenta estender o token por mais 60 dias.
// Falha aqui (por exemplo, token com menos de 24 h) não é erro.
async function refreshToken(token) {
  try {
    const result = await graphGet("/refresh_access_token", { grant_type: "ig_refresh_token" }, token);
    if (!result.ok || typeof result.body?.access_token !== "string") {
      log(`renovação do token não aplicada (HTTP ${result.status}).`);
      return;
    }
    const days = Math.round(Number(result.body.expires_in) / 86400);
    log(`token renovado; vale por mais ~${Number.isFinite(days) ? days : "?"} dias.`);
    if (result.body.access_token !== token) {
      console.warn("[instagram] ATENÇÃO: a Meta devolveu um token diferente. Gere e cole um novo na Vercel (docs/instagram/GUIA-CELO.md).");
    }
  } catch (error) {
    log(`renovação do token falhou (${error?.name ?? "erro"}).`);
  }
}

async function main() {
  const token = process.env.INSTAGRAM_ACCESS_TOKEN?.trim();
  if (!token) {
    await fallback("INSTAGRAM_ACCESS_TOKEN não definido");
    return;
  }

  const baseParams = { limit: String(REQUEST_LIMIT) };
  let result = await graphGet("/me/media", { ...baseParams, fields: FIELDS.join(",") }, token);
  if (!result.ok && result.status === 400) {
    // Alguns acessos não expõem "caption": tenta de novo sem ele.
    result = await graphGet("/me/media", { ...baseParams, fields: FIELDS.filter((f) => f !== "caption").join(",") }, token);
  }
  if (!result.ok || !Array.isArray(result.body?.data)) {
    const code = result.body?.error?.code;
    await fallback(`API respondeu HTTP ${result.status}${code ? `, código ${code}` : ""}; token inválido ou expirado?`);
    return;
  }

  const { default: sharp } = await import("sharp");
  await rm(IMAGE_DIR, { recursive: true, force: true });
  await mkdir(IMAGE_DIR, { recursive: true });

  const posts = [];
  for (const item of result.body.data) {
    if (posts.length >= MAX_POSTS) break;
    if (!/^\d+$/.test(String(item?.id)) || !isInstagramPermalink(String(item?.permalink))) continue;
    const imageUrl = pickImageUrl(item);
    if (typeof imageUrl !== "string") continue;

    try {
      const image = await downloadImage(imageUrl, sharp);
      if (!image) continue;
      await writeFile(new URL(`${item.id}.webp`, IMAGE_DIR), image.data);
      const caption = cleanText(item.caption, 280);
      posts.push({
        id: String(item.id),
        permalink: item.permalink,
        mediaType: item.media_type,
        timestamp: typeof item.timestamp === "string" ? item.timestamp : null,
        caption,
        alt: cleanText(item.caption, 120) ?? "Publicação do Instagram da Óticas AVAM",
        image: { src: `${PUBLIC_PREFIX}${item.id}.webp`, width: image.width, height: image.height },
      });
    } catch {
      // imagem que falhou: pula este post
    }
  }

  if (posts.length === 0) {
    await fallback("a API respondeu, mas nenhum post teve imagem utilizável");
    return;
  }

  await writeFeed(posts);
  log(`${posts.length} post(s) gravados.`);
  await refreshToken(token);
}

try {
  await main();
} catch (error) {
  try {
    await fallback(`erro inesperado (${error?.name ?? "erro"})`);
  } catch {
    console.warn("[instagram] não foi possível gravar o fallback; o build segue.");
  }
}
process.exit(0);
