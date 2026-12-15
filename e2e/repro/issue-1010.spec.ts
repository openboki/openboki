import { expect, test } from "@playwright/test";

// Issue #1010: 返品と運賃のステップ2で、買掛金50,000は正しく書き、運賃2,000だけを未払金にすると、
// 「後で払う代金50,000は買掛金です」と正しく書いた買掛金を直すよう言われた
test("返品と運賃 ステップ2で運賃だけを未払金にすると運賃の説明が出る", async ({ page }) => {
  await page.goto("/units/merchandise/returns-and-costs");
  await page.getByRole("button", { name: "今はしない" }).click();
  await page.getByRole("button", { name: "次へ →" }).click();
  const work = page.getByRole("region", { name: "ワークスペース" });
  await work.getByLabel("借方の科目1").fill("仕入");
  await work.getByLabel("借方の金額1").fill("52000");
  await work.getByLabel("貸方の科目1").fill("買掛金");
  await work.getByLabel("貸方の金額1").fill("50000");
  await work.getByRole("button", { name: "行を追加" }).nth(1).click();
  await work.getByLabel("貸方の科目2").fill("未払金");
  await work.getByLabel("貸方の金額2").fill("2000");
  await work.getByRole("button", { name: "記帳する" }).click();
  const status = page.getByRole("status").filter({ hasText: "もう一歩" });
  await expect(status).toBeVisible();
  await expect(status).not.toContainText("後で払う代金50,000は買掛金です");
  await expect(status).toContainText("運賃");
});
