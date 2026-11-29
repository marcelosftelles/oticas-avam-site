import { getDirectionsUrl, stores } from "../data";

export const locations = stores.map(({ address }) => ({
  street: address.street,
  label: [`${address.street}, ${address.number}`, address.complement].filter(Boolean).join(", "),
  district: `${address.neighborhood}, ${address.city} – ${address.state}`,
  directions: getDirectionsUrl(address),
}));
