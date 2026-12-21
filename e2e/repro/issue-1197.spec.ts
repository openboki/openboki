import { expect, test } from "@playwright/test";

// Issue #1197: 口のもうけのcalcで左右を足した330と答えると、1回目の誤答の説明が正解の30を言い切っていた。
// 「答えを見る」が出る前に答えが分かるので、取り違えと計算の仕方だけを言い、30は書かない
test("航海の儲けと複式の発見 ステップ2で330と答えても、説明が正解の30を書かない", async ({ page }) => {
  await page.goto("/units/birth-of-double-entry/venture-profit-and-double-entry");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const work = page.getByRole("region", { name: "ワークスペース" });
  await page.getByRole("button", { name: "次へ →" }).click();
  await work.getByPlaceholder(/金額/).fill("330");
  await work.getByRole("button", { name: "確認する" }).click();
  const status = page.getByRole("status").filter({ hasText: "もう一歩" });
  await expect(status).toContainText("330は左の150と右の180を足した額です");
  await expect(status).not.toContainText("30です");
  await expect(page.getByRole("button", { name: "答えを見る" })).not.toBeVisible();
});
