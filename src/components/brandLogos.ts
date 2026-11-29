// Logos oficiais das marcas de company.brands.confirmed. Origem de cada arquivo em public/img/marcas/README.md.
// A largura visual de cada logo fica em home.css (.logo-<id>), porque a CSP não aceita style inline.
export interface BrandLogo {
  name: string;
  src: string;
  width: number;
  height: number;
  id: string;
  onDark?: boolean;
}

export const brandLogos: Record<string, BrandLogo[]> = {
  "Ray-Ban": [{ name: "Ray-Ban", src: "/img/marcas/rayban.webp", width: 480, height: 249, id: "rayban" }],
  Zeiss: [{ name: "Zeiss", src: "/img/marcas/zeiss.webp", width: 480, height: 480, id: "zeiss" }],
  Oakley: [{ name: "Oakley", src: "/img/marcas/oakley.webp", width: 480, height: 175, id: "oakley" }],
  "Varilux / Essilor": [
    { name: "Varilux, uma marca Essilor", src: "/img/marcas/varilux.webp", width: 480, height: 177, id: "varilux" },
  ],
  "Hoya / Transitions": [
    { name: "Hoya", src: "/img/marcas/hoya.svg", width: 124, height: 28, id: "hoya", onDark: true },
    { name: "Transitions", src: "/img/marcas/transitions.webp", width: 480, height: 128, id: "transitions" },
  ],
};
