import { expect, test } from "@playwright/test";

// ジョヴァンニの貸しに3月7日のマッテオへの売り20を混ぜた90と答えると、汎用文だけが出て誤解「人名勘定の相手を取り違える」が付かなかった(覚え書きと人名勘定 ステップ2)
test("覚え書きでマッテオの売りを混ぜた90に、相手の取り違えの誤解が付く", async ({ page }) => {
  await page.goto("/units/birth-of-double-entry/memorandum-and-personal-accounts");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  await page.getByRole("button", { name: "次へ →" }).click();
  const work = page.getByRole("region", { name: "ワークスペース" });
  await work.getByPlaceholder("金額(ドゥカート)").fill("90");
  await work.getByRole("button", { name: "確認する" }).click();
  const wrong = page.getByRole("status").filter({ hasText: "もう一歩" });
  await expect(wrong).toBeVisible();
  await expect(wrong).toContainText("マッテオ");
  await expect(wrong).toContainText("よくある思い込み: 人名勘定の相手を取り違える");
});
