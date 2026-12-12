import { expect, test } from "@playwright/test";

// 仕入の「費用に分類する理由」が「使った犠牲」で、三分法の単元の説明(売れ残りは使ったとは言えない)と食い違う
test("用語集の仕入の理由が「使った犠牲」と言い切らない", async ({ page }) => {
  await page.goto("/glossary#purchases");
  const entry = page.locator("#purchases");
  await expect(entry).toContainText("費用に分類する理由");
  await expect(entry).not.toContainText("使った犠牲");
  await expect(entry).toContainText("いったん費用に集めておく");
});
