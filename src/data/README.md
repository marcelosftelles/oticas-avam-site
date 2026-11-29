# Dados da Óticas AVAM

`lojas.json` é a fonte das unidades. `empresa.json` é a fonte do contato principal, das redes, das marcas e dos dados legais. Importe os dados pelo módulo `src/data/index.ts` e use os mesmos campos no rodapé, nas lojas, nas marcas, no contato e no futuro JSON-LD.

```ts
import { company, getDirectionsUrl, stores } from "../data";

const whatsapp = company.contacts.whatsapp.number;
const directionsUrl = getDirectionsUrl(stores[0].address);
```

- `null` significa **PENDENTE**. Na interface, omita o campo ou exiba “A confirmar” quando a ausência for relevante. No JSON-LD, omita as propriedades pendentes.
- O WhatsApp do site tem uma única máscara em `company.contacts.whatsapp.placeholder`. Se `number` voltar a ser `null`, exiba a máscara sem link. Com número, use `https://wa.me/<number>` com código do país e DDD, apenas dígitos. Telefones das lojas seguem o mesmo formato nos dados, com `+` adicionado na hora de montar `tel:`.
- Cada dia em `hours` recebe `null` enquanto pendente, `[]` quando a loja estiver confirmada como fechada ou uma lista de intervalos `{ opensAt, closesAt }` em `HH:mm` no horário local. `coordinates` recebe `{ latitude, longitude }` apenas com confirmação. O complemento vazio indica que o endereço confirmado veio sem complemento.
- Use `getDirectionsUrl(store.address)` no link “Como chegar”. Ele monta a rota do Google Maps a partir do endereço confirmado. O link de rota não é a ficha da loja e não deve ser usado como `sameAs`.
- Exiba somente `brands.confirmed`. `brands.additional` fica pendente até o Celo confirmar outros nomes. Cada item é uma marca (Hoya e Transitions são entradas separadas, decisão 17); quem mapeia logos por nome deve usar os mesmos textos.

## Fontes

[Dados confirmados no inventário](../../docs/INVENTARIO.md#2-dados-confirmados-pelo-celo) e [decisões do Celo](../../docs/decisoes/2026-11-28-decisoes-do-celo.md). A [ficha pública da unidade Dom Bosco](https://www.google.com/maps/search/?api=1&query=%C3%93ticas%20Avam%2C%20Rua%20Dom%20Bosco%2C%20859%2C%20Boa%20Vista%2C%20Recife) também exibe “R. Dom Bôsco, 859”, com acento. A rota do Google Maps exibe “Imperatriz Teresa Cristina” com S. Nos dados, foi preservada a grafia “Imperatriz Tereza Cristina” confirmada pelo Celo. O WhatsApp do site (+55 81 8685-7441, decisão 14 de 29/11/2026) foi registrado exatamente como o Celo informou, com 8 dígitos após o DDD e sem o 9 inicial; antes de lançar, conferir que o link `wa.me` abre a conversa certa. CEP, telefone fixo, WhatsApp por loja, horários e coordenadas aguardam confirmação do Celo.
