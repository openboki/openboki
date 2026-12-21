import { expect, test } from "@playwright/test";

// Issue #1200: 貸倒引当金の定義と「貸倒れを見積もる」の本文が売掛金だけを対象に書いていて、
// 3級パスで先に学ぶ受取手形・電子記録債権も見積もりの対象になることがどこにも出てこなかった

test("用語集の貸倒引当金が、売掛金以外の受け取る権利も対象になることを示す", async ({ page }) => {
  await page.goto("/glossary#allowance_for_doubtful_accounts");
  const entry = page.locator("#allowance_for_doubtful_accounts");
  await expect(entry).toBeVisible();
  await expect(entry).toContainText(/受取手形|電子記録債権|売上債権/);
});

test("貸倒れを見積もる ステップ2で、受取手形や電子記録債権も合わせて見積もると説明する", async ({ page }) => {
  await page.goto("/units/bad-debts/allowance-for-doubtful-accounts");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  await page.getByRole("button", { name: "次へ →" }).click();
  await expect(page.getByText("ステップ2 / 10")).toBeVisible();
  const text = page.getByText(/受取手形.*電子記録債権.*合わせて見積も/);
  await expect(text).toBeVisible();
});
