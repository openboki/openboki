import { expect, test } from "@playwright/test";

// ツアーを最後まで終えたゲストには初回バナーを出さないので、「使い方」に効かないチェック欄を出さない(Issue #814)
test("ツアー完了後のチュートリアル案内のチェックが挙動と一致する", async ({ page }) => {
  await page.goto("/units/tutorial/first-entry?tour=1");
  const tour = page.getByRole("dialog", { name: "チュートリアル" });
  const work = page.getByRole("region", { name: "ワークスペース" });
  const next = () => tour.getByRole("button", { name: /^(次へ|はじめる)$/ }).click();
  await next();
  await next();
  await page.getByRole("button", { name: "次へ →" }).click();
  await work.getByLabel("借方の科目1").fill("現金");
  await work.getByLabel("借方の金額1").fill("100000");
  await next();
  await work.getByLabel("貸方の科目1").fill("資本金");
  await work.getByLabel("貸方の金額1").fill("100000");
  await next();
  await next();
  const saved = page.waitForResponse((r) => r.request().method() === "POST" && r.url().includes("/rest/v1/attempts"));
  await work.getByRole("button", { name: "記帳する" }).click();
  await saved;
  for (let i = 0; i < 4; i++) await next();
  await expect(tour).toContainText("12 / 12");
  await tour.getByRole("button", { name: "閉じる" }).last().click();

  await page.getByRole("button", { name: "使い方" }).first().click();
  const help = page.getByRole("dialog");
  await expect(help.getByText("チュートリアルは完了しています。")).toBeVisible();
  await expect(help.getByRole("checkbox", { name: /初めて単元を開いたとき/ })).toHaveCount(0);
  await page.keyboard.press("Escape");

  await page.goto("/units/merchandise/returns-and-costs");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("region", { name: "ガイド" }).getByRole("note").filter({ hasText: "チュートリアル" })).toHaveCount(0);
});
