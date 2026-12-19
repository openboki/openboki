import { expect, test } from "@playwright/test";

// 元本が普通預金に振り込まれる場面の見出し横に、紙幣と硬貨の「現金」の絵が添えられていた
test("貸付金の返済(普通預金への振り込み)の見出しに現金の絵が出ない", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/units/receivables-and-payables/loans");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const next = page.getByRole("button", { name: "次へ →" });
  const ws = page.getByRole("region", { name: "ワークスペース" });
  const post = async (debit: string, credit: string, amount: string) => {
    await ws.getByLabel("借方の科目1").fill(debit);
    await ws.getByLabel("借方の金額1").fill(amount);
    await ws.getByLabel("貸方の科目1").fill(credit);
    await ws.getByLabel("貸方の金額1").fill(amount);
    await page.getByRole("button", { name: "記帳する" }).click();
    await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  };
  await next.click();
  await post("貸付金", "普通預金", "100000");
  await next.click();
  for (const [label, value] of [["資産の予想", "increase"], ["負債の予想", "none"], ["純資産の予想", "increase"], ["収益の予想", "increase"], ["費用の予想", "none"]]) {
    await ws.getByLabel(label, { exact: true }).selectOption(value);
  }
  await page.getByRole("button", { name: "予想して記帳する" }).click();
  await next.click();
  await post("支払利息", "普通預金", "3000");
  await next.click();
  await ws.getByPlaceholder("金額(円)").fill("1500");
  await page.getByRole("button", { name: "確認する" }).click();
  await next.click();

  const guide = page.getByRole("region", { name: "ガイド" });
  await expect(guide.getByRole("heading", { name: "返してもらう" })).toBeVisible();
  await expect(guide).toContainText("普通預金に振り込まれました");
  await expect(guide.locator('[data-illustration="cash"]')).toHaveCount(0);
});
