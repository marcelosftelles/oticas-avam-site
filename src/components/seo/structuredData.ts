import { company, stores } from "../../data";

// JSON-LD da home: uma Organization e um Optician por unidade (src/data/lojas.json).
// Só entram dados confirmados: campos null (telefone, CEP, horário, coordenadas) são omitidos.
// A Organization leva o SAC; cada Optician leva o WhatsApp da própria loja como ContactPoint (o campo telephone fica para o fixo da loja, que ainda é PENDENTE).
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
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      telephone: `+${company.contacts.sac.number}`,
      availableLanguage: "pt-BR",
    },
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
      ...(store.whatsapp
        ? {
            contactPoint: {
              "@type": "ContactPoint",
              contactType: "customer service",
              telephone: `+${store.whatsapp}`,
              availableLanguage: "pt-BR",
            },
          }
        : {}),
      ...(store.coordinates
        ? { geo: { "@type": "GeoCoordinates", latitude: store.coordinates.latitude, longitude: store.coordinates.longitude } }
        : {}),
      ...(openingHours.length > 0 ? { openingHoursSpecification: openingHours } : {}),
      ...(origin ? { url: `${origin}/` } : {}),
    };
  });

  return [organization, ...opticians];
}

// Serializa para dentro de <script type="application/ld+json">. Escapa < > & e U+2028/U+2029 como escape JSON (barra invertida + u + 4 dígitos hexadecimais)
// para que texto dos dados, como "</script>" ou "<!--", nunca feche ou abra o bloco.
const backslash = String.fromCharCode(92);
// "<", ">", "&", U+2028 e U+2029.
const unsafeCodes = [0x3c, 0x3e, 0x26, 0x2028, 0x2029];
const unsafeChars = new RegExp(`[${unsafeCodes.map((code) => String.fromCharCode(code)).join("")}]`, "g");

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(
    unsafeChars,
    (char) => `${backslash}u${char.charCodeAt(0).toString(16).padStart(4, "0")}`,
  );
}
