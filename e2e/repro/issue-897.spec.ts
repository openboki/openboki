import { expect, test } from "@playwright/test";

// 「航海の儲けと複式の発見」ステップ2で、運賃か関税の片方だけを引き忘れた50・40と答えると、
// 誤解venture_costs_only_priceの説明が「買った代金だけを引き」と出て、関税や運賃を引いた答えと合わなかった(Issue #897)
test("航海の儲けと複式の発見 ステップ2で50・40・60と答えたときの誤解の説明が答えと合う", async ({ page }) => {
  await page.goto("/units/birth-of-double-entry/venture-profit-and-double-entry");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const work = page.getByRole("region", { name: "ワークスペース" });
  await page.getByRole("button", { name: "次へ →" }).first().click();
  const input = work.locator("input").first();
  for (const value of ["50", "40", "60"]) {
    await input.fill(value);
    await work.getByRole("button", { name: "確認する" }).click();
    const status = page.getByRole("status").filter({ hasText: "もう一歩" });
    await expect(status).toContainText("よくある思い込み: 運賃や関税を引かない");
    await expect(status).not.toContainText("買った代金だけを引き");
  }
});
