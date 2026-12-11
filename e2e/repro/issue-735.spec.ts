import { expect, test } from "@playwright/test";

// Issue #735: 金額欄にフォーカスを残したまま再読み込みすると、その欄の下書きだけカンマ無しで戻っていた
test("再読み込みで戻した下書きの金額は、最後に入れた欄もカンマ区切りで出る", async ({ page }) => {
  await page.goto("/units/receivables-and-payables/other-receivables-and-payables");
  await page.getByRole("button", { name: "次へ →" }).click();
  await expect(page.getByText("ステップ2 /").first()).toBeVisible();
  const work = page.getByRole("region", { name: "ワークスペース" });
  await work.getByLabel("借方の科目1", { exact: true }).fill("未収入金");
  await work.getByLabel("借方の金額1", { exact: true }).fill("50000");
  await work.getByLabel("貸方の科目1", { exact: true }).fill("備品");
  await work.getByLabel("貸方の金額1", { exact: true }).fill("50000");
  await page.reload();
  await expect(page.getByText("ステップ2 /").first()).toBeVisible();
  await expect(work.getByLabel("借方の金額1", { exact: true })).toHaveValue("50,000");
  await expect(work.getByLabel("貸方の金額1", { exact: true })).toHaveValue("50,000");
});
