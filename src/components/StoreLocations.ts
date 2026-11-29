import { getDirectionsUrl, stores } from "../data";

// URLs fornecidas por Compartilhar → Incorporar um mapa, na ficha de cada endereço.
const mapEmbeds: Record<string, string | undefined> = {
  "manoel-borba-33": "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3950.3867655633085!2d-34.88625830000001!3d-8.061973199999999!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x7ab18c73c32c0f9%3A0xcaeea912d2b47549!2sAv.%20Manoel%20Borba%2C%2033%20-%20Boa%20Vista%2C%20Recife%20-%20PE%2C%2050060-140!5e0!3m2!1spt-BR!2sbr!4v1795932117797!5m2!1spt-BR!2sbr",
  "dom-bosco-859": "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3950.4204802676472!2d-34.894610799999995!3d-8.0585202!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x7ab18c33b1a0e59%3A0x87a762427a55a8ae!2sR.%20Dom%20B%C3%B4sco%2C%20859%20-%20Boa%20Vista%2C%20Recife%20-%20PE%2C%2050070-070!5e0!3m2!1spt-BR!2sbr!4v1795932129008!5m2!1spt-BR!2sbr",
  "imperatriz-134-loja-2": "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3950.378449407579!2d-34.883687!3d-8.0628247!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x7ab18b88fa3a7c3%3A0xc434cc5d531252cb!2sR.%20Imperatriz%20Teresa%20Cristina%2C%20134%20-%20Boa%20Vista%2C%20Recife%20-%20PE%2C%2050060-120!5e0!3m2!1spt-BR!2sbr!4v1795932142418!5m2!1spt-BR!2sbr",
};

export const locations = stores.map(({ id, address }) => ({
  embed: mapEmbeds[id],
  street: address.street,
  label: [`${address.street}, ${address.number}`, address.complement].filter(Boolean).join(", "),
  district: `${address.neighborhood}, ${address.city} – ${address.state}`,
  directions: getDirectionsUrl(address),
}));
