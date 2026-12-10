import { expect, type Page, test } from "@playwright/test";

// Issue #651: 単元の初回バナーから寄り道したツアーでも、12/12が「3級パスの最初の単元へ」だけを出し、来た単元へ戻れなかった
async function runTourToLast(page: Page) {
  const dlg = page.getByRole("dialog", { name: "チュートリアル" });
  const work = page.getByRole("region", { name: "ワークスペース" });
  await dlg.getByRole("button", { name: "はじめる" }).click();
  await dlg.getByRole("button", { name: "次へ" }).click();
  await page.getByRole("button", { name: "次へ →" }).click();
  await work.getByLabel("借方の科目1").fill("現金");
  await work.getByLabel("借方の金額1").fill("100000");
  await work.getByLabel("貸方の科目1").fill("資本金");
  await work.getByLabel("貸方の金額1").fill("100000");
  for (let i = 0; i < 3; i++) await dlg.getByRole("button", { name: "次へ" }).click();
  await work.getByRole("button", { name: "記帳する", exact: true }).click();
  for (let i = 0; i < 4; i++) await dlg.getByRole("button", { name: "次へ" }).click();
  await expect(dlg).toContainText("12 / 12");
  return dlg;
}

test("初回バナーから始めたツアーの最後のカードが元の単元へ戻る案内を出す", async ({ page }) => {
  await page.goto("/units/merchandise/credit-transactions");
  await page.getByRole("region", { name: "ガイド" }).getByRole("link", { name: "はじめる" }).or(page.getByRole("button", { name: "はじめる" })).first().click();
  await page.waitForURL(/first-entry\?tour=1&from=/);
  const dlg = await runTourToLast(page);
  await expect(dlg).toContainText("「掛けで売る、掛けで買う」に戻って");
  await expect(dlg.getByRole("link", { name: "3級パスの最初の単元へ" })).toHaveCount(0);
  await dlg.getByRole("link", { name: "「掛けで売る、掛けで買う」へ戻る" }).click();
  await expect(page).toHaveURL(/\/units\/merchandise\/credit-transactions$/);
});

test("fromが無いツアーの最後のカードは3級パスの最初の単元を案内する", async ({ page }) => {
  await page.goto("/units/tutorial/first-entry?tour=1");
  const dlg = await runTourToLast(page);
  await expect(dlg.getByRole("link", { name: "3級パスの最初の単元へ" })).toBeVisible();
  await expect(dlg.getByRole("link", { name: /へ戻る$/ })).toHaveCount(0);
});
