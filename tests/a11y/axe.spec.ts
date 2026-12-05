import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { skipWithoutPages } from "../support/guard";
import { pages } from "../support/site";

skipWithoutPages();

const BLOCKING = ["serious", "critical"];

for (const url of pages) {
  test(`axe ${url}`, async ({ page }, testInfo) => {
    await page.goto(url);

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
      .analyze();

    await testInfo.attach("axe-resultado.json", {
      body: JSON.stringify(results.violations, null, 2),
      contentType: "application/json",
    });

    // moderate e minor ficam registrados, mas não bloqueiam (Definition of Done).
    for (const violation of results.violations) {
      if (!BLOCKING.includes(violation.impact ?? "")) {
        testInfo.annotations.push({
          type: `axe-${violation.impact}`,
          description: `${violation.id}: ${violation.nodes.length} nó(s)`,
        });
      }
    }

    const blocking = results.violations.filter((v) => BLOCKING.includes(v.impact ?? ""));
    expect(
      blocking.map((v) => `${v.impact} ${v.id}: ${v.help} (${v.nodes.length} nó(s))`),
      "violações axe serious ou critical",
    ).toEqual([]);
  });
}
