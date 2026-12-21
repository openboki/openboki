import { expect, test } from "@playwright/test";

// Issue #1164: 商品以外の後払いと手付金のステップ8(#917)と預かったお金、仮のお金のステップ9(#1026)で
// 前受金5,000と立替金2,000を消したのに、次の単元の開始残高が旧ステップの終わりのままで、
// 消したはずの科目が次の単元の期首に戻っていた。
// 開始残高を前の単元の終わり(前受金0、売掛金15,000、売上130,000、現金251,000、立替金0)に合わせ、
// 負債合計のcalcと本文もその値で書き直す
const skipTour = (page: import("@playwright/test").Page) =>
  page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});

test("預かったお金、仮のお金: 期首に前受金が無く、売掛金15,000と売上130,000が前の単元の終わりと合う", async ({ page }) => {
  const result = page.getByRole("region", { name: "結果" });
  await page.goto("/units/receivables-and-payables/temporary-and-deposits");
  await expect(result.locator("[data-account=accounts_receivable]")).toContainText("15,000");
  await expect(result.locator("[data-account=sales]")).toContainText("130,000");
  await expect(result.locator("[data-account=advance_received]")).toHaveCount(0);
  await expect(result.locator("[data-account=cash]")).toContainText("272,000");
});

test("約束を紙にする: 期首に前受金と立替金が無く、負債合計は前受金なしの310,000で正解する", async ({ page }) => {
  const result = page.getByRole("region", { name: "結果" });
  const work = page.getByRole("region", { name: "ワークスペース" });
  const guide = page.getByRole("region", { name: "ガイド" });
  const next = () => page.getByRole("button", { name: "次へ →" }).click();
  await page.goto("/units/receivables-and-payables/promissory-notes");
  await skipTour(page);
  await expect(result.locator("[data-account=cash]")).toContainText("251,000");
  await expect(result.locator("[data-account=accounts_receivable]")).toContainText("15,000");
  await expect(result.locator("[data-account=sales]")).toContainText("130,000");
  await expect(result.locator("[data-account=advance_received]")).toHaveCount(0);
  await expect(result.locator("[data-account=advances_paid]")).toHaveCount(0);

  await next();
  await work.getByLabel("借方の科目1").fill("買掛金");
  await work.getByLabel("借方の金額1").fill("30000");
  await work.getByLabel("貸方の科目1").fill("支払手形");
  await work.getByLabel("貸方の金額1").fill("30000");
  await work.getByRole("button", { name: "記帳する" }).click();
  await expect(page.getByText("できました", { exact: true })).toBeVisible();

  await next();
  await expect(guide).toContainText("買掛金30,000、未払金80,000、借入金200,000でした");
  await expect(guide).not.toContainText("前受金");
  await work.getByPlaceholder(/金額/).fill("310000");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(page.getByText("できました", { exact: true })).toBeVisible();
  await expect(page.getByText("負債の合計は310,000円で、手形を渡す前と同じです")).toBeVisible();
});

test("紙をやめて記録にする: 期首が約束を紙にするの終わり(現金251,000、売掛金95,000、売上270,000)と合う", async ({ page }) => {
  const result = page.getByRole("region", { name: "結果" });
  const guide = page.getByRole("region", { name: "ガイド" });
  await page.goto("/units/receivables-and-payables/electronic-records");
  await expect(result.locator("[data-account=cash]")).toContainText("251,000");
  await expect(result.locator("[data-account=accounts_receivable]")).toContainText("95,000");
  await expect(result.locator("[data-account=sales]")).toContainText("270,000");
  await expect(result.locator("[data-account=advance_received]")).toHaveCount(0);
  await expect(result.locator("[data-account=advances_paid]")).toHaveCount(0);
  await expect(guide).toContainText("売掛金95,000のうちの80,000がそれです");
});
