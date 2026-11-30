import { stores } from "../data";

// Cada loja tem o seu WhatsApp (src/data/lojas.json, decisão 30). As chamadas gerais abrem a escolha de loja;
// sem JavaScript, elas levam à seção Lojas, onde cada cartão tem o próprio botão.
const message = encodeURIComponent("Olá, vim pelo site da Óticas AVAM");

type StoreWithShortName = (typeof stores)[number] & { shortName?: string };

export const whatsappStores = stores
  .filter((store) => store.whatsapp !== null)
  .map((store) => ({
    id: store.id,
    name: (store as StoreWithShortName).shortName ?? `${store.address.street}, ${store.address.number}`,
    href: `https://wa.me/${store.whatsapp}?text=${message}`,
  }));

export const whatsappHrefFor = (id: string) => whatsappStores.find((store) => store.id === id)?.href ?? null;

/** Destino das chamadas gerais sem JavaScript; null quando nenhuma loja tem WhatsApp. */
export const whatsappHref = whatsappStores.length > 0 ? "#lojas" : null;
