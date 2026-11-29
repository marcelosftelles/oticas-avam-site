// @ts-check
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

// Saída estática (padrão do Astro). A URL canônica (`site`) fica PENDENTE:
// depende da decisão do Celo sobre domínio e www.
export default defineConfig({
  output: "static",
  vite: {
    plugins: [tailwindcss()],
  },
  security: {
    // CSP via meta tag com hashes calculados no build (docs/security/headers.md).
    // As diretivas frame-ancestors, object-src etc. vão no cabeçalho, em vercel.json.
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "font-src 'self'",
        "connect-src 'self'",
        "frame-src https://www.google.com",
      ],
    },
  },
});
