import { company, stores } from "../../data";

// JSON-LD da home: uma Organization e um Optician por unidade (src/data/lojas.json).
// Só entram dados confirmados: campos null (telefone, CEP, horário, coordenadas) são omitidos.
// Sem `site` no astro.config, não existe URL absoluta confiável: `url`, `logo` e os `@id` absolutos ficam de fora.
// Os `@id` viram fragmentos relativos ao documento, que o schema.org aceita.

type Json = Record<string, unknown>;

const days = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"] as const;
const dayNames = {
  monday: "Monday", tuesday: "Tuesday", wednesday: "Wednesday", thursday: "Thursday",
  friday: "Friday", saturday: "Saturday", sunday: "Sunday",
} as const;

export function buildStructuredData(site?: URL): Json[] {
  const origin = site?.origin;
  const orgId = origin ? `${origin}/#organizacao` : "#organizacao";

  const organization: Json = {
    "@type": "Organization",
    "@id": orgId,
    name: company.name,
    ...(company.legal.legalName ? { legalName: company.legal.legalName } : {}),
    taxID: company.legal.cnpj,
    ...(origin ? { url: `${origin}/` } : {}),
    sameAs: [company.social.instagram, company.social.tiktok],
    ...(company.contacts.whatsapp.number
      ? {
          contactPoint: {
            "@type": "ContactPoint",
            contactType: "customer service",
            telephone: `+${company.contacts.whatsapp.number}`,
            availableLanguage: "pt-BR",
          },
        }
      : {}),
  };

  const opticians = stores.map((store): Json => {
    const { address } = store;
    const openingHours = days.flatMap((day) =>
      (store.hours[day] ?? []).map(({ opensAt, closesAt }) => ({
        "@type": "OpeningHoursSpecification",
        dayOfWeek: `https://schema.org/${dayNames[day]}`,
        opens: opensAt,
        closes: closesAt,
      })),
    );
    return {
      "@type": "Optician",
      "@id": origin ? `${origin}/#${store.id}` : `#${store.id}`,
      name: store.name,
      parentOrganization: { "@id": orgId },
      address: {
        "@type": "PostalAddress",
        streetAddress: [`${address.street}, ${address.number}`, address.complement].filter(Boolean).join(", "),
        addressLocality: address.city,
        addressRegion: address.state,
        addressCountry: "BR",
        ...(address.postalCode ? { postalCode: address.postalCode } : {}),
      },
      ...(address.neighborhood ? { areaServed: `${address.neighborhood}, ${address.city}` } : {}),
      ...(store.phone ? { telephone: `+${store.phone}` } : {}),
      ...(store.coordinates
        ? { geo: { "@type": "GeoCoordinates", latitude: store.coordinates.latitude, longitude: store.coordinates.longitude } }
        : {}),
      ...(openingHours.length > 0 ? { openingHoursSpecification: openingHours } : {}),
      ...(origin ? { url: `${origin}/` } : {}),
    };
  });

  return [organization, ...opticians];
}
