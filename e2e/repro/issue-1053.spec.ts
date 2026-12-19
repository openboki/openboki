import { expect, test } from "@playwright/test";

// 「売上原価の計算」ステップ4で、ステップ3のあとの仕入の残高147,000をそのまま繰越商品へ移すと、
// 汎用文「科目は合っています。金額をもう一度確かめましょう。」だけで誤解の説明が付かなかった(Issue #1053)
test("ステップ4で仕入の残高147,000を繰越商品へ移すと誤解の説明が出る", async ({ page }) => {
  await page.goto("/units/merchandise/cost-of-goods-sold");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  await page.getByRole("button", { name: "次へ →" }).click();
  const work = page.getByRole("region", { name: "ワークスペース" });
  await work.getByPlaceholder(/金額/).fill("125000");
  await work.getByRole("button", { name: "確認する" }).click();
  await page.getByRole("button", { name: "次へ →" }).click();
  const fill = async (d: string, c: string, n: string) => {
    await work.getByLabel("借方の科目1").fill(d);
    await work.getByLabel("借方の金額1").fill(n);
    await work.getByLabel("貸方の科目1").fill(c);
    await work.getByLabel("貸方の金額1").fill(n);
    await work.getByRole("button", { name: /記帳する/ }).click();
  };
  await fill("仕入", "繰越商品", "15000");
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  await page.getByRole("button", { name: "次へ →" }).click();
  await fill("繰越商品", "仕入", "147000");
  const status = page.getByRole("status").filter({ hasText: "もう一歩" });
  await expect(status).toBeVisible();
  await expect(status).not.toContainText("科目は合っています。金額をもう一度確かめましょう。");
  await expect(status).toContainText("147,000");
  await expect(status).toContainText("売れ残り22,000");
});
