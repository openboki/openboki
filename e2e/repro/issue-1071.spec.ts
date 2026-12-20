import { expect, test } from "@playwright/test";

// Issue #1071: 減価償却とは何か ステップ5の比較図(直接法 / 間接法)が科目名だけで金額が無く、
// 本文の「備品を直接減らすと元がいくらだったかが消える」が図から読めなかった。
// 左右を備品のT勘定に替え、直接法は残高500,000に減り、間接法は600,000が残ることを金額で示す
test("直接法と間接法の比較図が、備品の金額を示す(ステップ5)", async ({ page }) => {
  await page.goto("/units/depreciation/what-is-depreciation");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const guide = page.getByRole("region", { name: "ガイド" });
  const work = page.getByRole("region", { name: "ワークスペース" });
  const next = () => page.getByRole("button", { name: "次へ →" }).click();
  await next();
  for (const [k, v] of Object.entries({ 資産: "decrease", 負債: "none", 純資産: "decrease", 収益: "none", 費用: "increase" }))
    await work.getByLabel(`${k}の予想`, { exact: true }).selectOption(v);
  await work.getByRole("button", { name: "予想して記帳する" }).click();
  await next();
  await work.getByPlaceholder("金額(円)").fill("-260000");
  await work.getByRole("button", { name: "確認する" }).click();
  await next();
  await next();

  const fig = guide.locator("figure").filter({ hasText: "直接法" });
  const direct = fig.getByText("直接法", { exact: false }).first().locator("..");
  const indirect = fig.getByText("間接法", { exact: false }).first().locator("..");
  // 直接法: 取得原価600,000から100,000を引いた残高500,000だけが残る
  await expect(direct).toContainText("600,000");
  await expect(direct).toContainText("100,000");
  await expect(direct).toContainText("残高500,000");
  // 間接法: 備品は600,000のまま
  await expect(indirect).toContainText("残高600,000");
  await expect(indirect).not.toContainText("500,000");
});
