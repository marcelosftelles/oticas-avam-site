import { stores } from "./index";

// Contrato e regras de exibição em docs/avaliacoes/regras-google.md.
// `avaliacoes.generated.json` é gerado por scripts/google-reviews-sync.mjs a cada build e não vai para o git.

export interface GoogleReview {
  /** Obrigatório exibir o nome do autor. */
  authorName: string;
  /** Link do perfil do autor no Google Maps, ou null. */
  authorUri: string | null;
  /** Foto do autor servida pelo próprio site (WebP 96 x 96), ou null. */
  avatar: string | null;
  rating: number;
  /** Texto original do autor. NÃO editar, resumir nem cortar. Exibir como texto puro. */
  text: string | null;
  /** Idioma do texto (atributo `lang`), ou null. */
  language: string | null;
  /** Ex.: "há 2 semanas". Recomendado exibir. */
  relativeTime: string | null;
  publishTime: string | null;
  /** Link da avaliação no Google Maps: o visitante deve poder abri-la. */
  reviewUri: string | null;
  /** Link para denunciar a avaliação no Google (recomendado exibir). */
  flagUri: string | null;
}

export interface StoreReviews {
  storeId: string;
  /** Ex.: "Av. Manoel Borba, 33". Todas as lojas se chamam "Óticas AVAM". */
  label: string;
  /** "ok": há nota e dados do Google; "fallback": mostrar só o link. */
  status: "ok" | "fallback";
  rating: number | null;
  ratingCount: number | null;
  reviews: GoogleReview[];
  /** Sempre preenchido: "Ver todas no Google" (ou "Ver avaliações no Google" no fallback). */
  mapsUrl: string;
}

export interface GoogleReviewsData {
  /** ISO 8601 da consulta ao Google, ou null sem dados. Mostre "Consultado em ...". */
  generatedAt: string | null;
  stores: StoreReviews[];
}

interface GeneratedStore {
  rating: number | null;
  ratingCount: number | null;
  mapsUri: string | null;
  reviews: GoogleReview[];
}

const files = import.meta.glob<{ generatedAt?: unknown; stores?: Record<string, GeneratedStore> }>(
  "./avaliacoes.generated.json",
  { eager: true, import: "default" },
);

const GOOGLE_URL = /^https:\/\/(www\.google\.com|google\.com|maps\.google\.com)\//;
const isGoogleUrl = (value: unknown): value is string => typeof value === "string" && GOOGLE_URL.test(value);
const orNull = (value: unknown): string | null => (isGoogleUrl(value) ? value : null);

function isReview(value: unknown): value is GoogleReview {
  const review = value as Partial<GoogleReview> | null;
  return (
    typeof review?.authorName === "string" &&
    typeof review.rating === "number" &&
    review.rating >= 1 &&
    review.rating <= 5 &&
    (review.avatar === null || (typeof review.avatar === "string" && review.avatar.startsWith("/img/avaliacoes/")))
  );
}

// Busca da ficha no Google Maps (URL oficial do Maps URLs): usa o Place ID quando existe.
function fallbackUrl(store: (typeof stores)[number]): string {
  const { address } = store;
  const query = `Óticas AVAM, ${address.street}, ${address.number}, ${address.neighborhood}, ${address.city} - ${address.state}`;
  const url = new URL("https://www.google.com/maps/search/");
  url.searchParams.set("api", "1");
  url.searchParams.set("query", query);
  if (store.googlePlaceId) url.searchParams.set("query_place_id", store.googlePlaceId);
  return url.href;
}

export function getGoogleReviews(): GoogleReviewsData {
  const generated = Object.values(files)[0];
  const byStore = generated?.stores ?? {};
  const result = stores.map((store): StoreReviews => {
    const label = [`${store.address.street}, ${store.address.number}`, store.address.complement].filter(Boolean).join(", ");
    const data = byStore[store.id];
    const reviews = Array.isArray(data?.reviews)
      ? data.reviews.filter(isReview).map((review) => ({
          ...review,
          authorUri: orNull(review.authorUri),
          reviewUri: orNull(review.reviewUri),
          flagUri: orNull(review.flagUri),
        }))
      : [];
    const hasRating = typeof data?.rating === "number" && typeof data.ratingCount === "number";
    return {
      storeId: store.id,
      label,
      status: hasRating ? "ok" : "fallback",
      rating: hasRating ? data.rating : null,
      ratingCount: hasRating ? data.ratingCount : null,
      reviews: hasRating ? reviews : [],
      mapsUrl: orNull(data?.mapsUri) ?? fallbackUrl(store),
    };
  });
  const anyOk = result.some((store) => store.status === "ok");
  return {
    generatedAt: anyOk && typeof generated?.generatedAt === "string" ? generated.generatedAt : null,
    stores: result,
  };
}
