import type { Page } from "@playwright/test";

/**
 * Lê o `content` de uma <meta>, ou `null` se ela não existir.
 * `getAttribute` esperaria 30 s por um elemento ausente; aqui a ausência é resposta.
 */
export async function metaContent(page: Page, selector: string): Promise<string | null> {
  return page
    .locator(selector)
    .evaluateAll((nodes) => (nodes[0] ? nodes[0].getAttribute("content") : null));
}
