import { company } from "./index";

// Contrato completo em docs/instagram/feed.md.
// `instagram.generated.json` é gerado por scripts/instagram-sync.mjs a cada build e não vai para o git.

export interface InstagramPost {
  id: string;
  /** Link da publicação em www.instagram.com. */
  permalink: string;
  mediaType: "IMAGE" | "CAROUSEL_ALBUM" | "VIDEO";
  /** ISO 8601, ou null. */
  timestamp: string | null;
  /** Legenda limpa (até 280 caracteres), ou null. Mostre só como texto. */
  caption: string | null;
  /** Texto alternativo pronto para o <img>. */
  alt: string;
  /** Imagem servida pelo próprio site (WebP, 720 px de largura no máximo). */
  image: { src: string; width: number; height: number };
}

export interface InstagramFeed {
  /** "ok" quando há posts; "fallback" quando só o link para o perfil deve aparecer. */
  status: "ok" | "fallback";
  profileUrl: string;
  /** Ex.: "@oticasavam". */
  handle: string;
  generatedAt: string | null;
  posts: InstagramPost[];
}

const files = import.meta.glob<{ generatedAt?: unknown; posts?: unknown }>("./instagram.generated.json", {
  eager: true,
  import: "default",
});

const isPost = (value: unknown): value is InstagramPost => {
  const post = value as Partial<InstagramPost> | null;
  return (
    typeof post?.id === "string" &&
    /^\d+$/.test(post.id) &&
    typeof post.permalink === "string" &&
    /^https:\/\/www\.instagram\.com\/(p|reel|tv)\/[\w-]+\/?$/.test(post.permalink) &&
    typeof post.alt === "string" &&
    typeof post.image?.src === "string" &&
    post.image.src.startsWith("/img/instagram/") &&
    Number.isFinite(post.image.width) &&
    Number.isFinite(post.image.height)
  );
};

export function getInstagramFeed(): InstagramFeed {
  const profileUrl = company.social.instagram;
  const handle = `@${new URL(profileUrl).pathname.replaceAll("/", "")}`;
  const generated = Object.values(files)[0];
  const posts = Array.isArray(generated?.posts) ? generated.posts.filter(isPost) : [];
  return {
    status: posts.length > 0 ? "ok" : "fallback",
    profileUrl,
    handle,
    generatedAt: typeof generated?.generatedAt === "string" ? generated.generatedAt : null,
    posts,
  };
}
