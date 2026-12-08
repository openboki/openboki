import { expect, test } from "@playwright/test";

// Issue #640: 「商品以外の後払いと手付金」ステップ2で、来月受け取るショーケースの代金を現金・普通預金で書くと
// 「5つの要素の動きは合っています。使っている科目を見直しましょう。」だけが出て、読み落としにも未収入金にも触れなかった
for (const account of ["現金", "普通預金"]) {
  test(`ショーケースの代金を${account}で書いた誤答に、まだ受け取っていない説明が出る`, async ({ page }) => {
    await page.goto("/units/receivables-and-payables/other-receivables-and-payables");
    await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
    const work = page.getByRole("region", { name: "ワークスペース" });
    await page.getByRole("button", { name: "次へ →" }).click();
    await work.getByLabel("借方の科目1").fill(account);
    await work.getByLabel("借方の金額1").fill("50000");
    await work.getByLabel("貸方の科目1").fill("備品");
    await work.getByLabel("貸方の金額1").fill("50000");
    await page.getByRole("button", { name: "記帳する" }).click();
    const feedback = page.getByRole("status").filter({ hasText: "もう一歩" });
    await expect(feedback).toBeVisible();
    await expect(feedback).not.toContainText("5つの要素の動きは合っています");
    await expect(feedback).toContainText("未収入金");
  });
}
