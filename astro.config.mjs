// @ts-check
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

// Saída estática (padrão do Astro). A URL canônica (`site`) fica PENDENTE:
// depende da decisão do Celo sobre domínio e www. Ver issue #3.
export default defineConfig({
  output: "static",
  vite: {
    plugins: [tailwindcss()],
  },
});
