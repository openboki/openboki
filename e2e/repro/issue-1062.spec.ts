import { expect, test } from "@playwright/test";

// Issue #1062: ステップ2でジョヴァンニの7行を全部足した170と、受け取った42を引かずに買った8・払った5を
// 足した128を答えると、汎用文だけが出て誤解「受け取った分を引かない」が付かなかった
test("覚え書きの7行を全部足した170、受け取りを引かない128に誤解が付く", async ({ page }) => {
  await page.goto("/units/birth-of-double-entry/memorandum-and-personal-accounts");
  await page.getByRole("button", { name: "今はしない" }).click();
  await page.getByRole("button", { name: "次へ →" }).click();
  const work = page.getByRole("region", { name: "ワークスペース" });
  const input = work.locator("form[data-tour=task-calc] input");
  for (const value of ["170", "128"]) {
    await input.fill(value);
    await work.getByRole("button", { name: "確認する" }).click();
    await expect(page.getByRole("status").filter({ hasText: "もう一歩" })).toContainText("受け取った分を引かない");
  }
});
