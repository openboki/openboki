import { expect, test } from "@playwright/test";

// Issue #992: 覚え書きの場面(ステップ2)の「残高」を押すと、勘定科目の左右の差という定義が出た。
// 覚え書きには勘定科目も左右も無いので、ステップ2ではリンクを外し、左右のページができるステップ3で初めてbalanceを参照する
const unitPath = "/units/birth-of-double-entry/memorandum-and-personal-accounts";

async function openUnit(page: import("@playwright/test").Page) {
  await page.goto(unitPath);
  const skip = page.getByRole("button", { name: "今はしない" });
  if (await skip.isVisible().catch(() => false)) await skip.click();
}

test("覚え書きの場面で開く「残高」の定義が勘定科目に限らない", async ({ page }) => {
  await openUnit(page);
  await page.getByRole("button", { name: "次へ →" }).click();
  const guide = page.getByRole("region", { name: "ガイド" });
  await expect(guide).toContainText("ジョヴァンニにいくら貸している?");
  const link = guide.getByRole("button", { name: "残高", exact: true });
  if ((await link.count()) === 0) return; // リンクを外した直し方なら通す
  await link.first().click();
  await expect(page.getByRole("dialog").last()).not.toContainText(/^.*ある勘定科目の左の合計と右の合計の差/);
});

test("人名勘定のページを作るステップで初めて「残高」の用語リンクが出る", async ({ page }) => {
  await openUnit(page);
  const next = page.getByRole("button", { name: "次へ →" });
  const guide = page.getByRole("region", { name: "ガイド" });
  const work = page.getByRole("region", { name: "ワークスペース" });
  await next.click();
  await expect(guide).toContainText("ジョヴァンニにいくら貸している?");
  // ステップ2の課題を解かないと「次へ →」が有効にならない
  await work.getByPlaceholder("金額(ドゥカート)").fill("70");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  await next.click();
  await expect(guide).toContainText("人ごとにページを分ける");
  const link = guide.getByRole("button", { name: "残高", exact: true });
  await expect(link).toHaveCount(1);
  await link.click();
  await expect(page.getByRole("dialog").last()).toContainText("左の合計と右の合計の差");
});
