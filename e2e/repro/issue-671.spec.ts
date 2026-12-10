import { expect, test } from "@playwright/test";

// 「覚え書きと人名勘定」ステップ2で、受け取り2回のうち1回だけを引き忘れた85・100と答えると、
// 誤解claim_ignores_receiptsが当てはまるのに汎用文だけが出ていた(Issue #671)
test("覚え書きと人名勘定 ステップ2で85・100と答えると引き忘れた受け取りの日付と誤解の説明が付く", async ({ page }) => {
  await page.goto("/units/birth-of-double-entry/memorandum-and-personal-accounts");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const work = page.getByRole("region", { name: "ワークスペース" });
  await page.getByRole("button", { name: "次へ →" }).first().click();
  for (const [value, day] of [
    ["100", "14日"],
    ["85", "5日"],
  ]) {
    await work.getByPlaceholder(/金額/).fill(value);
    await work.getByRole("button", { name: "確認する" }).click();
    const status = page.getByRole("status").filter({ hasText: "もう一歩" });
    await expect(status).toContainText(day);
    await expect(status).toContainText("よくある思い込み: 受け取った分を引かない");
  }
});
