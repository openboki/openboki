import { expect, test } from "@playwright/test";

// Issue #921: 前の単元(航海の儲けと複式の発見)で胡椒50袋を売り切って閉じた「胡椒(アレクサンドリア航海)」と同じ名前の口が、
// 108年後のこの単元のステップ1で「先祖の時代と同じく…売れ残った最後の袋」の左10として出て、通しで学ぶ人が読み返していた
test("ヴェネツィア式のステップ1は、前の単元で売り切った胡椒の口を「売れ残り」と書かず、別の航海の口として出す", async ({ page }) => {
  await page.goto("/units/birth-of-double-entry/venetian-method-and-pacioli");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const guide = page.getByRole("region", { name: "ガイド" });
  const result = page.getByRole("region", { name: "結果" });

  await expect(guide).toContainText("胡椒");
  await expect(guide).not.toContainText(/先祖の時代と同じく胡椒の航海のページ[^。]*。こちらは売れ残った/);
  // 先祖のアレクサンドリア航海とは別の口だと本文で言い、口の名前も前の単元と分ける
  await expect(guide).toContainText("先祖の代のアレクサンドリア航海とは別の口");
  await expect(result.getByRole("region", { name: "元帳" })).toContainText("胡椒(ベイルート航海)");
  await expect(result).not.toContainText("胡椒(アレクサンドリア航海)");
});
