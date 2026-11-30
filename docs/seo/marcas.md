# Marcas: grafia oficial e sites (30/11/2026)

Fonte da lista: `materiais/informacoes-da-otica.txt` (Celo, 30/11/2026), decisões 28 e 29. Dados em `src/data/marcas.json`.

**Autorização de logos e criativos:** o Celo declara que a AVAM tem autorização (decisão 28). É declaração dele, sem documento anexado. Logos e criativos só de fontes oficiais das marcas, com a origem registrada (tarefa do Frontend, issue #86).

**Método:** abri o site oficial de cada marca e li o título e o texto da página (navegador e requisição HTTP, 30/11/2026). Atualizado no mesmo dia, depois do pedido do Orquestrador de confirmar as marcas PENDENTE. `CONFIRMADO` = site oficial lido com o nome da marca. `PENDENTE` = nada oficial lido; o nome fica como o Celo escreveu (só a capitalização foi ajustada). Nenhum fabricante foi inventado. Os sites que bloquearam a leitura ficaram `PENDENTE`.

## Armações (17 de 24 confirmadas)

| Nome no site | Escrito pelo Celo | Site oficial | Situação |
|---|---|---|---|
| Ray-Ban | Rayban | ray-ban.com/brazil | CONFIRMADO. Grafia com hífen. |
| Vogue Eyewear | Vogue | vogue-eyewear.com | CONFIRMADO |
| Armani | Armani | armani.com | CONFIRMADO |
| Polo Ralph Lauren | Polo | ralphlauren.global/br/en | CONFIRMADO. O Celo escreveu "Polo". |
| Nike | Nike | nike.com | CONFIRMADO. A página é da marca Nike; a linha de óculos não foi lida. |
| Náutica | Náutica | não achado | PENDENTE. nautica.com bloqueou a leitura em 30/11/2026. nautica.com.br é de conteúdo náutico, outra empresa. A grafia da marca pode ser "Nautica", sem acento; não confirmada. |
| Versace | Versace | versace.com/br/pt | CONFIRMADO |
| Converse | Converse | converse.com | CONFIRMADO |
| Michael Kors | Michael Kors | michaelkors.com.br | CONFIRMADO. O Celo escreveu "Michael kors"; só a capitalização muda. |
| Grazi | Grazi | não achado | PENDENTE. Busca em 30/11/2026 não achou site oficial da marca; fontes secundárias indicam licença da Luxottica, sem link oficial. |
| Bulget | Bulget | não achado | PENDENTE. Sem site oficial achado em 30/11/2026. bulget.com é um comparador de preços turco, outra empresa. |
| Ana Hickmann | Ana Hickmann | goeyeweargroup.com/ana-hickmann | CONFIRMADO. anahickmann.com é uma página estacionada; não há site próprio da marca. A fonte é o site do parceiro, não da marca. |
| Marchon | Marchon | marchon.com | CONFIRMADO. Marchon é fabricante e distribuidor de armações, não uma marca de consumo; confirmar com o Celo se entra como marca na página. |
| DKNY | DKNY | dkny.com | CONFIRMADO |
| Calvin Klein | Calvin Klein | calvinklein.com.br | CONFIRMADO |
| Lacoste | Lacoste | lacoste.com/br | CONFIRMADO |
| Emporio Armani | Emporio Armani | armani.com/en-us/emporio-armani | CONFIRMADO. O Celo escreveu "Empório Armani"; a grafia oficial não tem acento. |
| Oakley | Oakley | oakley.com/pt-br | CONFIRMADO |
| Speedo | Speedo | speedo.com | CONFIRMADO. A página é da marca Speedo; a linha de óculos não foi lida. |
| Kipling | Kipling | kipling.com.br | CONFIRMADO. A página é de bolsas e mochilas; a linha de óculos não foi lida. |
| Tecnol | Tecnol | não achado | PENDENTE. tecnol.com.br é a Tecnol Sistemas Lineares (Criciúma/SC), outra empresa; não usar como site da marca de armações. |
| Platini | Platini | não achado | PENDENTE. Site oficial da marca não confirmado em 30/11/2026; nome como o Celo escreveu. |
| Tiffy | Tiffy | não achado | PENDENTE. Site oficial da marca não confirmado em 30/11/2026; nome como o Celo escreveu. |
| Bott | Bott | não achado | PENDENTE. Site oficial da marca não confirmado em 30/11/2026; nome como o Celo escreveu. |

## Lentes (6 de 10 confirmadas)

| Nome no site | Escrito pelo Celo | Site oficial | Situação |
|---|---|---|---|
| Varilux | Varilux | essilor.com/br-pt/produtos/varilux | CONFIRMADO. Marca da Essilor. |
| Kodak | Kodak | kodaklenses.com/en | CONFIRMADO. Nome da marca no site: "KODAK Lenses". |
| Espace Plus | Espace Plus | não achado | PENDENTE. Site oficial da marca não confirmado em 30/11/2026; nome como o Celo escreveu. |
| Zeiss | Zeiss | zeiss.com.br/vision-care/home.html | CONFIRMADO |
| Hoyalux | Hoyalux | hoyavision.com/br/produtos/lentes-progressivas/hoyalux-balansis | CONFIRMADO. Linha de lentes da Hoya; o "Hoya" da lista antiga é a marca-mãe. |
| Gold | Gold | não achado | PENDENTE. Site oficial da marca não confirmado em 30/11/2026; nome como o Celo escreveu. |
| Advance | Advance | não achado | PENDENTE. Site oficial da marca não confirmado em 30/11/2026; nome como o Celo escreveu. |
| Star | Star | não achado | PENDENTE. Site oficial da marca não confirmado em 30/11/2026; nome como o Celo escreveu. |
| Haytek | Haytek | haytek.com.br | CONFIRMADO |
| Transitions | Transitions | transitions.com/pt-br | CONFIRMADO. Não está na lista nova do Celo; mantida pela decisão 29. |

## Observações

- Seguem PENDENTE as marcas sem site oficial achado: Náutica, Grazi, Bulget, Tecnol, Platini, Tiffy, Bott, Espace Plus, Gold, Advance e Star (podem ser linhas de produto ou fornecedor). Mantêm o nome do Celo.
- Marchon é fabricante, não marca de consumo: a pergunta ao Celo está com o Orquestrador.
- A frase de "Marcas que trabalhamos" em `src/content/home.ts` segue com as 6 marcas anteriores, todas ainda válidas. Trocar pela lista completa depende da seção de marcas do Frontend.