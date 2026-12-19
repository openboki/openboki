import { expect, test } from "@playwright/test";

// Issue #1065: 用語「諸掛」の定義(ポップオーバー、用語集)が負担者の条件なしに
// 「仕入のときは仕入に含め、売るときは発送費にする」と言い切り、本文の「お店が負担する運賃」と範囲が違っていた(#248の残り)
test("諸掛のポップオーバーと用語集が、お店が負担する運賃に限った定義を出す", async ({ page }) => {
  await page.goto("/units/merchandise/returns-and-costs");
  await page.getByRole("button", { name: "今はしない" }).click();
  await page.getByRole("button", { name: "次へ →" }).click();
  await page.getByRole("region", { name: "ガイド" }).getByRole("button", { name: "諸掛", exact: true }).first().click();
  const pop = page.getByRole("dialog");
  await expect(pop).toContainText("仕入に含め");
  await expect(pop).toContainText("負担");

  await page.goto("/glossary#incidental_costs");
  const entry = page.locator("#incidental_costs");
  await expect(entry).toContainText("仕入に含め");
  await expect(entry).toContainText("負担");

  // 発送費の定義も、お店が負担した運賃に限る
  const shipping = page.locator("#shipping_expense");
  await expect(shipping).toContainText("運賃");
  await expect(shipping).toContainText("負担");
});
