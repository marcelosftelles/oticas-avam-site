import companyData from "./empresa.json";
import storeData from "./lojas.json";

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
  /** Place ID do Google (avaliações, #15). null = PENDENTE: obter com `npm run places:find` e conferir no Maps. */
  googlePlaceId: string | null;
}

interface Company {
  name: string;
  contacts: { whatsapp: { number: string | null; placeholder: string } };
  social: { instagram: string; tiktok: string };
  brands: { confirmed: string[]; additional: string[] | null };
  legal: { cnpj: string; legalName: string | null };
}

export const stores: Store[] = storeData;
export const company: Company = companyData;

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
