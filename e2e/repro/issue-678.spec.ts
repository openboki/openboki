import { expect, test } from "@playwright/test";

// 「商品以外の後払いと手付金」ステップ4で前払金 / 現金を予約額の40,000で書くと、
// 予約額と手付金の取り違えに触れず「金額をもう一度確かめましょう」だけが出ていた(Issue #678)
test("手付金のステップで予約額40,000を書くと、取り違えに触れる説明が出る", async ({ page }) => {
  const work = page.getByRole("region", { name: "ワークスペース" });
  const post = async (debit: [string, number], credit: [string, number]) => {
    await work.getByLabel("借方の科目1").fill(debit[0]);
    await work.getByLabel("借方の金額1").fill(String(debit[1]));
    await work.getByLabel("貸方の科目1").fill(credit[0]);
    await work.getByLabel("貸方の金額1").fill(String(credit[1]));
    await work.getByRole("button", { name: /記帳する/ }).first().click();
  };
  await page.goto("/units/receivables-and-payables/other-receivables-and-payables");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  await page.getByRole("button", { name: "次へ →" }).click();
  await post(["未収入金", 50000], ["備品", 50000]);
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  await page.getByRole("button", { name: "次へ →" }).click();
  for (const [k, v] of Object.entries({ 資産: "increase", 負債: "increase", 純資産: "none", 収益: "none", 費用: "none" })) {
    await page.getByLabel(`${k}の予想`, { exact: true }).selectOption(v);
  }
  await page.getByRole("button", { name: /予想して記帳する/ }).first().click();
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  await page.getByRole("button", { name: "次へ →" }).click();
  await post(["前払金", 40000], ["現金", 40000]);
  const status = page.getByRole("status").filter({ hasText: "もう一歩" });
  await expect(status).toBeVisible();
  await expect(status).not.toContainText("金額をもう一度確かめましょう");
  await expect(status).toContainText("10,000");
  await expect(status).toContainText("よくある思い込み: 予約額を手付金にする");
});
