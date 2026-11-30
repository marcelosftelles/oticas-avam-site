import companyData from "./empresa.json";
import storeData from "./lojas.json";
import brandData from "./marcas.json";

interface StoreAddress {
  street: string;
  number: string;
  complement: string;
  neighborhood: string;
  city: string;
  state: string;
  postalCode: string | null;
}

type Day = "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday" | "sunday";

interface Store {
  id: string;
  name: string;
  address: StoreAddress;
  phone: string | null;
  whatsapp: string | null;
  hours: Record<Day, { opensAt: string; closesAt: string }[] | null>;
  coordinates: { latitude: number; longitude: number } | null;
}

interface Company {
  name: string;
  contacts: {
    whatsapp: { number: string | null; placeholder: string };
    sac: { number: string; display: string; source: string };
  };
  social: { instagram: string; tiktok: string };
  brands: { confirmed: string[]; additional: string[] | null };
  legal: { cnpj: string; legalName: string | null };
}

interface Brand {
  /** Grafia a exibir: a oficial quando CONFIRMADO; senão, o que o Celo escreveu (só capitalização ajustada). */
  name: string;
  celoName: string;
  officialUrl: string | null;
  verification: "CONFIRMADO" | "PENDENTE";
  source: string | null;
  note: string | null;
}

interface BrandList {
  updatedAt: string;
  source: string;
  logoAuthorization: string;
  frames: Brand[];
  lenses: Brand[];
}

export const stores: Store[] = storeData;
export const brandList: BrandList = brandData as BrandList;
export const company: Company = companyData;

const quantity = ["nenhuma", "uma", "duas", "três", "quatro", "cinco", "seis"];
// Quantidade de lojas lida de lojas.json, para os textos que a citam.
export const storeCount = stores.length;
export const storeCountText = quantity[storeCount] ?? String(storeCount);

export function getDirectionsUrl(address: StoreAddress): string {
  const destination = [
    `${address.street}, ${address.number}`,
    address.complement,
    address.neighborhood,
    `${address.city} - ${address.state}`,
    "Brasil",
  ].filter(Boolean).join(", ");

  const url = new URL("https://www.google.com/maps/dir/");
  url.searchParams.set("api", "1");
  url.searchParams.set("destination", destination);
  return url.href;
}
