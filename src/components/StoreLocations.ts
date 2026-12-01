import { getDirectionsUrl, stores } from "../data";
import { whatsappHrefFor } from "./whatsapp";

// URLs fornecidas por Compartilhar → Incorporar um mapa, na ficha de cada endereço.
const mapEmbeds: Record<string, string | undefined> = {
  // Borba 23 e 71 não têm ficha de empresa no Google: o embed é do ponto do endereço (Compartilhar → Incorporar um mapa).
  "manoel-borba-23": "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3950.3864022685652!2d-34.886136799999996!3d-8.0620104!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x7ab18c73e5a30df%3A0xf17c376b5bf79abd!2sAv.%20Manoel%20Borba%2C%2023%20-%20Boa%20Vista%2C%20Recife%20-%20PE%2C%2050060-140!5e0!3m2!1spt-BR!2sbr!4v1796089351839!5m2!1spt-BR!2sbr",
  "manoel-borba-71": "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3950.388124974024!2d-34.8864837!3d-8.061834!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x7ab18c73ca30c3b%3A0x3364fd30441a9a96!2sAv.%20Manoel%20Borba%2C%2071%20-%20Boa%20Vista%2C%20Recife%20-%20PE%2C%2050060-140!5e0!3m2!1spt-BR!2sbr!4v1796089373718!5m2!1spt-BR!2sbr",
  "manoel-borba-33": "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3950.3867655633085!2d-34.88625830000001!3d-8.061973199999999!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x7ab18c73c32c0f9%3A0xcaeea912d2b47549!2sAv.%20Manoel%20Borba%2C%2033%20-%20Boa%20Vista%2C%20Recife%20-%20PE%2C%2050060-140!5e0!3m2!1spt-BR!2sbr!4v1795932117797!5m2!1spt-BR!2sbr",
  "dom-bosco-859": "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3950.4204802676472!2d-34.894610799999995!3d-8.0585202!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x7ab18c33b1a0e59%3A0x87a762427a55a8ae!2sR.%20Dom%20B%C3%B4sco%2C%20859%20-%20Boa%20Vista%2C%20Recife%20-%20PE%2C%2050070-070!5e0!3m2!1spt-BR!2sbr!4v1795932129008!5m2!1spt-BR!2sbr",
};

export const locations = stores.map(({ id, address }) => ({
  id,
  embed: mapEmbeds[id],
  whatsapp: whatsappHrefFor(id),
  street: address.street,
  label: [`${address.street}, ${address.number}`, address.complement].filter(Boolean).join(", "),
  district: `${address.neighborhood}, ${address.city} – ${address.state}`,
  directions: getDirectionsUrl(address),
}));

const quantity = ["nenhuma", "uma", "duas", "três", "quatro", "cinco", "seis"];
// Quantidade de lojas lida de src/data, para os textos que a citam.
export const storeCount = locations.length;
export const storeCountText = quantity[storeCount] ?? String(storeCount);
