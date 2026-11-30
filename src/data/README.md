# Dados da Óticas AVAM

`lojas.json` é a fonte das unidades (nome curto em `shortName`, WhatsApp de cada loja em `whatsapp`, ficha do Google em `googleMapsUrl`). `empresa.json` é a fonte do contato principal, do SAC (`contacts.sac`), das redes, das marcas confirmadas pelo Celo antes de 30/11 (`brands`, usadas nos logos) e dos dados legais. `marcas.json` é a lista de marcas de 30/11/2026, separada em armações e lentes, com grafia e site oficial por marca (`verification`: `CONFIRMADO` ou `PENDENTE`). Importe os dados pelo módulo `src/data/index.ts` e use os mesmos campos no rodapé, nas lojas, nas marcas, no contato e no futuro JSON-LD.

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

[Dados confirmados no inventário](../../docs/INVENTARIO.md#2-dados-confirmados-pelo-celo) e [decisões do Celo](../../docs/decisoes/2026-11-28-decisoes-do-celo.md). A [ficha pública da unidade Dom Bosco](https://www.google.com/maps/search/?api=1&query=%C3%93ticas%20Avam%2C%20Rua%20Dom%20Bosco%2C%20859%2C%20Boa%20Vista%2C%20Recife) também exibe “R. Dom Bôsco, 859”, com acento. A unidade da R. Imperatriz Tereza Cristina, 134, loja 2, fechou (decisão 23, 29/11/2026) e foi removida dos dados. O WhatsApp do site (+55 81 8685-7441, decisão 14 de 29/11/2026) foi registrado exatamente como o Celo informou, com 8 dígitos após o DDD e sem o 9 inicial; antes de lançar, conferir que o link `wa.me` abre a conversa certa. Em 30/11/2026 entraram as 4 lojas, o WhatsApp de cada uma e o SAC (decisões 26 a 30, `materiais/informacoes-da-otica.txt`). CEP, telefone fixo, horários e coordenadas aguardam confirmação do Celo (CEP veio do ViaCEP, base dos Correios, em 30/11/2026, e está em `postalCodeSource`); as fichas do Google das Av. Manoel Borba, 23 e 71 não foram achadas. Quando o texto citar o número de lojas, use `storeCountText` de `src/data`.
