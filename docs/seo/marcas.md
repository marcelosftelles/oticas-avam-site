# Marcas: grafia oficial e sites (30/11/2026)

Fonte da lista: `materiais/informacoes-da-otica.txt` (Celo, 30/11/2026), decisões 28 e 29. Dados em `src/data/marcas.json`.

**Autorização de logos e criativos:** o Celo declara que a AVAM tem autorização (decisão 28). É declaração dele, sem documento anexado. Logos e criativos só de fontes oficiais das marcas, com a origem registrada (tarefa do Frontend, issue #86).

**Método:** abri o site de cada marca e li o título da página (navegador e requisição HTTP, 30/11/2026). `CONFIRMADO` = site oficial lido com o nome da marca. `PENDENTE` = nada oficial lido; o nome fica como o Celo escreveu (só a capitalização foi ajustada). Nenhum fabricante foi inventado. Os sites que bloquearam a leitura ficaram `PENDENTE`.

## Armações (13 de 24 confirmadas)

| Nome no site | Escrito pelo Celo | Site oficial | Situação |
|---|---|---|---|
| Ray-Ban | Rayban | ray-ban.com/brazil | CONFIRMADO (grafia com hífen) |
| Vogue Eyewear | Vogue | vogue-eyewear.com | CONFIRMADO |
| Armani | Armani | armani.com | CONFIRMADO |
| Polo | Polo | ralphlauren.com bloqueou a leitura | PENDENTE |
| Nike | Nike | nike.com | CONFIRMADO (linha de óculos não lida) |
| Náutica | Náutica | bloqueou a leitura | PENDENTE (pode ser "Nautica") |
| Versace | Versace | versace.com/br/pt | CONFIRMADO |
| Converse | Converse | converse.com | CONFIRMADO |
| Michael Kors | Michael kors | não abriu | PENDENTE |
| Grazi | Grazi | não achado | PENDENTE |
| Bulget | Bulget | não achado | PENDENTE |
| Ana Hickmann | Ana Hickmann | não achado (grupo Go Eyewear, não é o site da marca) | PENDENTE |
| Marchon | Marchon | marchon.com | CONFIRMADO. É fabricante/distribuidor, não marca de consumo: confirmar com o Celo |
| DKNY | DKNY | dkny.com | CONFIRMADO |
| Calvin Klein | Calvin Klein | calvinklein.com.br | CONFIRMADO |
| Lacoste | Lacoste | lacoste.com/br | CONFIRMADO |
| Emporio Armani | Empório Armani | armani.com | PENDENTE (grafia sem acento não lida na página) |
| Oakley | Oakley | oakley.com/pt-br | CONFIRMADO |
| Speedo | Speedo | speedo.com | CONFIRMADO (linha de óculos não lida) |
| Kipling | Kipling | kipling.com.br | CONFIRMADO (a página é de bolsas) |
| Tecnol | Tecnol | tecnol.com.br é a Tecnol Sistemas Lineares, outra empresa | PENDENTE |
| Platini | Platini | não achado | PENDENTE |
| Tiffy | Tiffy | não achado | PENDENTE |
| Bott | Bott | não achado | PENDENTE |

## Lentes (3 de 10 confirmadas)

| Nome no site | Escrito pelo Celo | Site oficial | Situação |
|---|---|---|---|
| Varilux | Varilux | essilor.com.br e varilux.com.br não abriram | PENDENTE |
| Kodak | Kodak | kodaklenses.com | CONFIRMADO (nome no site: "KODAK Lenses") |
| Espace Plus | Espace Plus | não achado | PENDENTE |
| Zeiss | Zeiss | zeiss.com.br/vision-care | CONFIRMADO |
| Hoyalux | Hoyalux | hoyavision.com (marca-mãe Hoya) | PENDENTE (linha Hoyalux não lida) |
| Gold | Gold | não achado | PENDENTE |
| Advance | Advance | não achado | PENDENTE |
| Star | Star | não achado | PENDENTE |
| Haytek | Haytek | haytek.com.br | CONFIRMADO (ramo de lentes não lido) |
| Transitions | (não está na lista nova) | não lido | PENDENTE. Mantida pela decisão 29 |

## Observações

- Os PENDENTE só se resolvem com o Celo (site, Instagram ou nota do fornecedor de cada marca).
- A frase de "Marcas que trabalhamos" em `src/content/home.ts` segue com as 6 marcas anteriores, todas ainda válidas. Trocar pela lista completa depende da seção de marcas do Frontend.