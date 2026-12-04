import { brandList } from "../data";

// Logos oficiais da vitrine, pelo nome em src/data/marcas.json. Origem de cada arquivo em public/img/marcas/README.md.
// tone: fundo do cartão que respeita o arquivo oficial (light = logo escuro ou colorido; dark = logo branco; black =
// arquivo oficial já sobre preto). Marca PENDENTE ou sem logo oficial encontrado aparece só com o nome.
interface ShowcaseLogo {
  src: string;
  width: number;
  height: number;
  tone: "light" | "dark" | "black";
}

const logos: Record<string, ShowcaseLogo> = {
  "Ray-Ban": { src: "/img/marcas/rayban.webp", width: 480, height: 249, tone: "light" },
  "Vogue Eyewear": { src: "/img/marcas/vogue-eyewear.webp", width: 379, height: 160, tone: "light" },
  "Polo Ralph Lauren": { src: "/img/marcas/polo-ralph-lauren.webp", width: 480, height: 147, tone: "light" },
  Nike: { src: "/img/marcas/nike.webp", width: 456, height: 160, tone: "dark" },
  Versace: { src: "/img/marcas/versace.webp", width: 480, height: 106, tone: "light" },
  Converse: { src: "/img/marcas/converse.webp", width: 238, height: 160, tone: "dark" },
  "Michael Kors": { src: "/img/marcas/michael-kors.webp", width: 480, height: 45, tone: "light" },
  "Ana Hickmann": { src: "/img/marcas/ana-hickmann.webp", width: 358, height: 94, tone: "dark" },
  Marchon: { src: "/img/marcas/marchon.webp", width: 480, height: 110, tone: "light" },
  Nautica: { src: "/img/marcas/nautica.webp", width: 480, height: 68, tone: "dark" },
  Bulget: { src: "/img/marcas/bulget.webp", width: 343, height: 78, tone: "dark" },
  DKNY: { src: "/img/marcas/dkny.webp", width: 480, height: 108, tone: "black" },
  "Calvin Klein": { src: "/img/marcas/calvin-klein.webp", width: 480, height: 75, tone: "black" },
  Lacoste: { src: "/img/marcas/lacoste.webp", width: 480, height: 85, tone: "black" },
  "Emporio Armani": { src: "/img/marcas/emporio-armani.webp", width: 480, height: 45, tone: "light" },
  "Armani Exchange": { src: "/img/marcas/armani-exchange.webp", width: 480, height: 95, tone: "light" },
  Haytek: { src: "/img/marcas/haytek.webp", width: 480, height: 132, tone: "dark" },
  Oakley: { src: "/img/marcas/oakley.webp", width: 480, height: 175, tone: "light" },
  Speedo: { src: "/img/marcas/speedo.webp", width: 480, height: 92, tone: "light" },
  Kipling: { src: "/img/marcas/kipling.webp", width: 115, height: 40, tone: "light" },
  Varilux: { src: "/img/marcas/varilux.webp", width: 480, height: 177, tone: "light" },
  // Logos enviados pelo Celo em 04/12/2026 (origem em public/img/marcas/README.md). Hoya usa o SVG oficial já do site.
  "Espace Plus Digital": { src: "/img/marcas/espace-plus-digital.webp", width: 215, height: 160, tone: "light" },
  "Advance Vision": { src: "/img/marcas/advance-vision.webp", width: 430, height: 77, tone: "light" },
  "Star Lens": { src: "/img/marcas/star-lens.webp", width: 245, height: 160, tone: "dark" },
  Hoya: { src: "/img/marcas/hoya.svg", width: 124, height: 28, tone: "dark" },
  Kodak: { src: "/img/marcas/kodak.webp", width: 378, height: 160, tone: "light" },
  Zeiss: { src: "/img/marcas/zeiss.webp", width: 480, height: 480, tone: "light" },
  Transitions: { src: "/img/marcas/transitions.webp", width: 480, height: 128, tone: "light" },
};

const toTiles = (brands: typeof brandList.frames) =>
  brands.map(({ name, verification }) => ({
    name,
    logo: verification === "CONFIRMADO" ? logos[name] ?? null : null,
  }));

export const showcaseGroups = [
  { id: "frames", tiles: toTiles(brandList.frames) },
  { id: "lenses", tiles: toTiles(brandList.lenses) },
];
