import { expect, test } from "@playwright/test";

// 「覚え書きと人名勘定」で、ステップ2の125(買いを足して受け取りを引かない)と、
// ステップ5の60(22日の払いを落とす)・80(18日の買いを引かない)に、汎用文だけが出て誤解が付かなかった(Issue #721)
test("覚え書きと人名勘定 ステップ2の125とステップ5の60・80に、どの行を取り違えたかと誤解の説明が付く", async ({ page }) => {
  await page.goto("/units/birth-of-double-entry/memorandum-and-personal-accounts");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const work = page.getByRole("region", { name: "ワークスペース" });
  const next = page.getByRole("button", { name: "次へ →" });
  const amount = work.getByPlaceholder(/金額/);
  const check = work.getByRole("button", { name: "確認する" });
  const status = page.getByRole("status").filter({ hasText: "もう一歩" });
  const done = page.getByRole("status").filter({ hasText: "できました" });

  // ステップ2: 売った115に10を足し、受け取った45を引かない125
  await next.click();
  await amount.fill("125");
  await check.click();
  await expect(status).toContainText("よくある思い込み: 受け取った分を引かない");
  await expect(status).toContainText("18日");
  await expect(status).toContainText("22日");
  await amount.fill("70");
  await check.click();
  await expect(done).toBeVisible();
  await next.click();
  await next.click();

  // ステップ4: 正しく振り分ける
  const board = page.getByRole("group", { name: "仕分けボード" });
  for (const [item, box] of [
    ["3月9日", "左"],
    ["3月14日", "右"],
    ["3月18日", "右"],
    ["3月20日", "左"],
    ["3月22日", "左"],
  ]) {
    await board.getByRole("button", { name: new RegExp("^" + item) }).first().click();
    await board.getByRole("button", { name: new RegExp("^" + box) }).first().click();
  }
  await check.click();
  await expect(done).toBeVisible();
  await next.click();

  // ステップ5: 22日の払いを落とした60、18日の買いを引かない80
  await amount.fill("60");
  await check.click();
  await expect(status).toContainText("3月22日");
  await expect(status).toContainText("よくある思い込み: 相手に払った分も貸しから引く");
  await amount.fill("80");
  await check.click();
  await expect(status).toContainText("3月18日");
  await expect(status).toContainText("よくある思い込み: 後払いで買っても貸し");
});
