import { expect, test } from "@playwright/test";

// 「航海の儲けと複式の発見」ステップ2で、運賃か関税の片方だけを引き忘れた40・50と答えると、
// 両方を引き忘れた60に付く誤解venture_costs_only_priceが当てはまるのに汎用文だけが出ていた(Issue #806)
test("航海の儲けと複式の発見 ステップ2で40・50と答えると引き忘れた方の名前と誤解の説明が付く", async ({ page }) => {
  await page.goto("/units/birth-of-double-entry/venture-profit-and-double-entry");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const work = page.getByRole("region", { name: "ワークスペース" });
  await page.getByRole("button", { name: "次へ →" }).first().click();
  for (const [value, missed] of [
    ["40", "関税10"],
    ["50", "運賃20"],
  ]) {
    await work.locator("input").first().fill(value);
    await work.getByRole("button", { name: "確認する" }).click();
    const status = page.getByRole("status").filter({ hasText: "もう一歩" });
    await expect(status).toContainText(missed);
    await expect(status).toContainText("よくある思い込み: 運賃と関税を引かない");
  }
});
