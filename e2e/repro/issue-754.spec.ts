import { expect, test } from "@playwright/test";

// Issue #754: 用語集の「間接法」の例が「貸方に減価償却累計額を書く」と総称の科目で書かれていた。
// 単元「減価償却とは何か」では総称を貸方に書くと誤解accumulated_depreciation_any_assetが付くので、
// 例どおりに記帳した学習者が「もう一歩」と言われる。例は単元と同じく資産ごとの科目で書く
test("用語集の間接法の例が、単元で誤答になる総称の減価償却累計額を貸方に書かない", async ({ page }) => {
  await page.goto("/glossary#indirect_method");
  const entry = page.locator('[id="indirect_method"]');
  await expect(entry).toContainText("例:");
  await expect(entry).not.toContainText("貸方に減価償却累計額");
  await expect(entry).toContainText("貸方に備品減価償却累計額");
});
