import { test } from "@playwright/test";

/**
 * Testes que dependem de seções que ainda não existem. Estão marcados com
 * `test.fixme`: aparecem como PULADOS no relatório e no resumo do CI, nunca como
 * verdes. Cada um vira teste real no PR da seção correspondente, que também
 * cria o Section Object em tests/support/sections/.
 */

test.describe("Hero e carrossel (issue #11)", () => {
  test.fixme("troca de slide por botão e por teclado", async () => {
    // Precisa: botões Anterior/Próximo e indicadores com nome acessível.
  });
  test.fixme("pausa no hover, no foco e pelo botão de pausa", async () => {});
  test.fixme("com reducedMotion: 'reduce' não há autoplay", async () => {
    // page.emulateMedia({ reducedMotion: "reduce" }) e slide ativo estável por 8 s,
    // medido com expect.poll, sem waitForTimeout.
  });
});

test.describe("Lojas (issue #14)", () => {
  test.fixme("endereço, horário e telefone iguais a src/data/lojas.json", async () => {
    // Lê src/data/lojas.json (unidades ativas: decisão 6 do Celo) e compara com a tela.
  });
  test.fixme("'Como chegar' abre o Google Maps correto em nova aba", async () => {});
  test.fixme("mapa só carrega após o clique, sem requisição ao Google antes", async () => {});
});

test.describe("Contato (issue #16, sem formulário)", () => {
  test.fixme("botão de WhatsApp usa o número de src/data/ e abre em nova aba", async () => {});
});

test.describe("JSON-LD e NAP (issues #9 e #6)", () => {
  test.fixme("exatamente 1 Organization e 1 Optician por loja ativa (3 hoje)", async () => {
    // Lê src/data/lojas.json (decisão 6 do Celo) e conta os blocos JSON-LD da página.
  });
  test.fixme("nome, endereço e telefone do JSON-LD e da página iguais a src/data/lojas.json", async () => {});
  test.fixme("sem AggregateRating sem fonte confirmada pelo Celo", async () => {});
  test.fixme("FAQPage só existe se houver FAQ confirmado na página", async () => {});
});

test.describe("Regressão visual", () => {
  test.fixme("toHaveScreenshot das seções em mobile e desktop", async () => {
    // As linhas de base só podem ser geradas depois que o Celo aprovar a direção visual (#10).
  });
});
