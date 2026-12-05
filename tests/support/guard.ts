import { test } from "@playwright/test";
import { hasPages, NO_PAGES_REASON } from "./site";

/** Pula o arquivo inteiro, de forma visível no relatório, enquanto não há páginas. */
export function skipWithoutPages(): void {
  test.skip(!hasPages, NO_PAGES_REASON);
}
