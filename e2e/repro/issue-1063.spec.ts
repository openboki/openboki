import { expect, test } from "@playwright/test";

test("項目が文の仕分けボードで候補に戻したときもかぎ括弧で区切って読み上げる", async ({ page }) => {
  await page.goto("/units/birth-of-double-entry/memorandum-and-personal-accounts");
  await page.getByRole("button", { name: "今はしない" }).click();
  await page.getByRole("button", { name: "次へ →" }).click();
  const work = page.getByRole("region", { name: "ワークスペース" });
  await work.locator("form[data-tour=task-calc] input").fill("70");
  await work.getByRole("button", { name: "確認する" }).click();
  await page.getByRole("button", { name: "次へ →" }).click();
  await page.getByRole("button", { name: "次へ →" }).click();
  const item = work.getByRole("button", { name: /3月18日/ }).first();
  await item.click();
  await work.locator("[data-drop=right]").click({ position: { x: 8, y: 8 } });
  await expect(work.getByRole("status").first()).toHaveText("「3月18日 布2反を買った。10ドゥカートは後で払う」を「右(こちらが彼に負う)」の箱に入れました");
  await item.click();
  await expect(work.getByRole("status").first()).toHaveText("「3月18日 布2反を買った。10ドゥカートは後で払う」を候補に戻しました");
});
