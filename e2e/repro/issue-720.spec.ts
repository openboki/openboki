import { test, expect } from "@playwright/test";

test("用語集のドゥカートが、帳簿の単位を金貨だと言い切らない", async ({ page }) => {
  await page.goto("/glossary#ducat");
  const entry = page.locator("#ducat");
  await expect(entry).toContainText("ヴェネツィア共和国が1284年から鋳造した金貨");
  await expect(entry).not.toContainText("商人の帳簿はこの単位で金額を書いた");
  await expect(entry).toContainText("歴史の単元では簡単のため");
});
