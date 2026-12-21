import { expect, test } from "@playwright/test";

// 借方が正解のまま貸方だけを取り違えた仕訳に、「借方と貸方が逆です。入れ替えても…」と正しい側を直させる説明が出た(Issue #1182)
test("5つの要素と仕訳のステップ2で現金 / 普通預金と書くと、貸借が逆だとは言わない", async ({ page }) => {
  await page.goto("/units/bookkeeping-basics/five-elements");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  await page.getByRole("button", { name: "次へ →" }).click();
  const work = page.getByRole("region", { name: "ワークスペース" });
  await work.getByLabel("借方の科目1").fill("現金");
  await work.getByLabel("借方の科目1").press("Escape");
  await work.getByLabel("借方の金額1").fill("1000000");
  await work.getByLabel("貸方の科目1").fill("普通預金");
  await work.getByLabel("貸方の科目1").press("Escape");
  await work.getByLabel("貸方の金額1").fill("1000000");
  await work.getByRole("button", { name: "記帳する", exact: true }).click();
  const feedback = page.getByRole("status").filter({ hasText: "もう一歩" });
  await expect(feedback).toBeVisible();
  await expect(feedback).not.toContainText("借方と貸方が逆です");
  await expect(feedback).not.toContainText("左は現金にしてみましょう");
});
