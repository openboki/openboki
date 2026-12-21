import { expect, test } from "@playwright/test";

// Issue #1222: ステップ5(ページを読む)で受け取りの行だけを引き忘れた47(14日の12)と77(5日の30と14日の12)を
// 答えると、汎用文だけが出て誤解「受け取った分を引かない」が付かなかった
test("人名勘定のページで受け取りを引き忘れた47と77に誤解が付く", async ({ page }) => {
  await page.goto("/units/birth-of-double-entry/memorandum-and-personal-accounts");
  await page.getByRole("button", { name: "今はしない" }).click();
  await page.getByRole("button", { name: "次へ →" }).click();
  const work = page.getByRole("region", { name: "ワークスペース" });
  const input = work.locator("form[data-tour=task-calc] input");
  await input.fill("70");
  await work.getByRole("button", { name: "確認する" }).click();
  await page.getByRole("button", { name: "次へ →" }).click();
  await page.getByRole("button", { name: "次へ →" }).click();
  const board = page.getByRole("group", { name: "仕分けボード" });
  const placement = {
    mar9_wine: "left",
    mar14_receipt: "right",
    mar18_cloth: "right",
    mar20_pepper: "left",
    mar22_payment: "left",
  };
  for (const [id, box] of Object.entries(placement)) {
    await board.locator(`[data-chip="${id}"]`).click();
    await board.locator(`[data-drop="${box}"] > button`).first().click();
  }
  await work.getByRole("button", { name: "確認する" }).click();
  await page.getByRole("button", { name: "次へ →" }).click();
  await expect(page.getByText("ステップ5 / 7")).toBeVisible();
  for (const value of ["47", "77"]) {
    await input.fill(value);
    await work.getByRole("button", { name: "確認する" }).click();
    await expect(page.getByRole("status").filter({ hasText: "もう一歩" })).toContainText("受け取った分を引かない");
  }
});
