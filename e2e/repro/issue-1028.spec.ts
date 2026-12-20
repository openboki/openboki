import { expect, test } from "@playwright/test";

// Issue #1028: 定額法ステップ2で、現金払いの軽バンの貸方を当座預金・未払金と書くと、誤解の説明が付かず汎用文だけが出た
test("定額法 ステップ2で貸方を当座預金・未払金にすると、取り違えを言う説明が出る", async ({ page }) => {
  await page.goto("/units/depreciation/straight-line");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const work = page.getByRole("region", { name: "ワークスペース" });
  const status = page.getByRole("status").filter({ hasText: "もう一歩" });
  await page.getByRole("button", { name: "次へ →" }).click();
  await expect(page.getByText("ステップ2 / 9")).toBeVisible();

  for (const account of ["当座預金", "未払金"]) {
    await work.getByLabel("借方の科目1").fill("車両運搬具");
    await work.getByLabel("借方の金額1").fill("1200000");
    await work.getByLabel("貸方の科目1").fill(account);
    await work.getByLabel("貸方の金額1").fill("1200000");
    await work.getByRole("button", { name: "記帳する" }).click();
    await expect(status).toBeVisible();
    await expect(status).not.toContainText("使っている科目を見直しましょう");
    await expect(status).not.toContainText("結果の表で何が動くはずかを考えて");
    await expect(status).toContainText("現金");
    await expect(status).toContainText(account);
  }
});
