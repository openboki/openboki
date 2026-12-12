import { expect, test } from "@playwright/test";

// 3級パスで科目「給料」が初めて出るこの単元で、本文の「給料」に用語リンクが無く、費用の科目だと本文から確かめられなかった
test("預かったお金、仮のお金 ステップ1・2の「給料」が用語リンクになっている", async ({ page }) => {
  await page.goto("/units/receivables-and-payables/temporary-and-deposits");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const guide = page.getByRole("region", { name: "ガイド" });
  const salaryLink = guide.getByRole("button", { name: "給料", exact: true });

  await expect(guide.getByRole("heading", { name: "アルバイトの給料日" })).toBeVisible();
  await expect(salaryLink).toHaveCount(1);

  await page.getByRole("button", { name: "次へ →" }).click();
  await expect(guide.getByRole("heading", { name: "給料を払う" })).toBeVisible();
  await expect(salaryLink).toHaveCount(1);

  // リンク先のポップオーバーで、費用の科目だと確かめられる
  await salaryLink.click();
  await expect(page.getByText("従業員に支払う給料")).toBeVisible();
});
