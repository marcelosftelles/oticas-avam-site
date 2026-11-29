# Avaliações do Google (issue #15)

Coleta de 29/11/2026, pedida pelo Celo: avaliações reais, de nota máxima, para uma seção fixa do site. Dados em `src/data/avaliacoes.json`.

## Como foi coletado

- Fichas públicas de cada unidade no Google Maps, vistas **sem login** no navegador do OpenBot. Nenhuma API, nenhum script de raspagem em lote.
- Sem login, o Google mostra uma "visualização limitada": só as **5 primeiras** avaliações de cada ficha. "Ver mais avaliações" pede login e não foi usado. Os filtros por assunto (gerente, consultor, vendedor, preço, nota) devolvem as mesmas 5.
- Texto, nome e nota copiados exatamente; nada foi corrigido, resumido ou "melhorado". O "…" no fim da avaliação de Ximena Santos é do próprio Google (texto cortado; `truncated: true`).
- Data: o Google mostra só "um ano atrás" e "2 anos atrás". Guardamos o texto original (`dateOriginal`) e o ano aproximado calculado em 29/11/2026 (`dateApproximate`); não há mês nem dia.
- Link: o Google não dá endereço por avaliação sem login; `url` é a ficha da unidade, onde a avaliação aparece.
- Fotos de perfil não foram baixadas. `hasReviewPhoto` só diz se a avaliação tem foto anexada (Emanuelly Vieira). O Frontend usa avatar com iniciais, a menos que o Celo peça as fotos.
- Prints das três fichas, com nota e total: `C:\Users\Usuario\OpenBot\Shared\avam-materiais\avaliacoes\` (fora do repositório).

## Resultado: 5 avaliações, não 10

| Unidade | Ficha no Google | Nota | Total | Avaliações usáveis |
|---|---|---|---|---|
| Av. Manoel Borba, 33 | "Óticas Avam" | 5,0 | 26 | 5 (as únicas visíveis sem login; todas de 5 estrelas) |
| R. Dom Bôsco, 859 | "Óticas Avam" | — | 0 | 0 (ficha sem nenhuma avaliação) |
| R. Imperatriz Tereza Cristina, 134, loja 2 | "Ótica Avam", R. Imperatriz Teresa Cristina, 134 | 3,7 | 3 | 0 (ver abaixo) |

Para chegar a 10, é preciso uma destas saídas, que dependem do Celo:
1. Alguém do negócio, com login no Google, abre a ficha da Manoel Borba (26 avaliações) e envia os textos (ou exporta pelo Perfil da Empresa, que dá acesso a todas as avaliações da própria ficha).
2. Pedir aos clientes novas avaliações nas fichas das outras duas unidades.

## Pontos que o Celo precisa ver

- **A ficha da Imperatriz está marcada pelo Google como "Permanentemente fechado"**, com telefone (81) 3231-5529, sem "loja 2" no endereço, 3,7 de nota e avaliações de 6 e 7 anos atrás (uma de 1 estrela). O Celo confirmou a loja no endereço; o Perfil da Empresa precisa ser corrigido ou reivindicado, senão o Google pode mostrar a loja como fechada. Essas avaliações não entram na seleção.
- Existe outra ficha "OTICAS AVAM" (nota 5,0, 1 avaliação) em R. Joaquim Nabuco, endereço que não está entre as lojas confirmadas. Não foi usada.
- A ficha da Manoel Borba traz o telefone (81) 3126-1802. Segue **não confirmado** e não entra em `lojas.json`.

## Regras para exibir

- Mostre só estas avaliações, sem editar o texto. Nome como aparece no Google; indique a origem ("Avaliação no Google") e a data coletada.
- Não escreva depoimentos nem complete as avaliações cortadas.
- **Não** marque as avaliações com JSON-LD (`Review`, `AggregateRating`) no site da própria empresa: as diretrizes do Google não aceitam avaliações da empresa sobre si mesma, e a nota exibida precisaria de fonte atualizada. Se o site exibir "5,0 · 26 avaliações no Google", cite a data da consulta (29/11/2026).
- Os nomes são de pessoas reais. O Celo pediu o uso; o tratamento de dados pessoais (LGPD) está pausado pela decisão 20 e não foi analisado aqui.
