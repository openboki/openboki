import { expect, test } from "@playwright/test";

// 「減価償却とは何か」ステップ5で、左に総称の減価償却累計額、右に備品減価償却累計額を書くと、
// 誤解が付かず汎用文と比較表だけが出ていた(Issue #696)。候補の先頭をEnterで選ぶとこの形になる
test("減価償却とは何か ステップ5で左を総称の減価償却累計額にすると誤解が付く", async ({ page }) => {
  await page.goto("/units/depreciation/what-is-depreciation");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const next = page.getByRole("button", { name: "次へ →" });
  const work = page.getByRole("region", { name: "ワークスペース" });
  await next.click();
  const choose = { 資産: "decrease", 負債: "none", 純資産: "decrease", 収益: "none", 費用: "increase" };
  for (const [k, v] of Object.entries(choose)) await work.getByLabel(`${k}の予想`, { exact: true }).selectOption(v);
  await work.getByRole("button", { name: "予想して記帳する" }).click();
  await next.click();
  await work.getByPlaceholder(/金額/).fill("-260000");
  await work.getByPlaceholder(/金額/).press("Enter");
  await next.click();
  await next.click();
  await expect(page.getByText("ステップ5 / 9")).toBeVisible();

  await work.getByLabel("借方の科目1").fill("減価償却累計額");
  await work.getByLabel("借方の金額1").fill("100000");
  await work.getByLabel("貸方の科目1").fill("備品減価償却累計額");
  await work.getByLabel("貸方の金額1").fill("100000");
  await work.getByRole("button", { name: "記帳する" }).click();
  const status = page.getByRole("status").filter({ hasText: "もう一歩" });
  await expect(status).toContainText("よくある思い込み: 累計額はどの資産の分でもよい");
  await expect(status).toContainText("左には減価償却費100,000");
});
