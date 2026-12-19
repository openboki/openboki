import { expect, test, type Locator, type Page } from "@playwright/test";

// 「もうけは現金ではない」と教えるステップの見出し横に金貨の袋(coin-pouch)の絵が出ていた。
// 場面に出てくる帳簿の絵(ledger)に替えたことを、2つの単元で固定する。

const next = (page: Page) => page.getByRole("button", { name: "次へ →" }).first().click();

const fill = async (work: Locator, d: string, da: number, c: string, ca: number) => {
  await work.getByLabel("借方の科目1").fill(d);
  await work.getByLabel("借方の金額1").fill(String(da));
  await work.getByLabel("貸方の科目1").fill(c);
  await work.getByLabel("貸方の金額1").fill(String(ca));
};

test("航海の儲けと複式の発見 ステップ7「もうけを元手に移す」の絵が金貨の袋ではなく帳簿", async ({ page }) => {
  await page.goto("/units/birth-of-double-entry/venture-profit-and-double-entry");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const work = page.getByRole("region", { name: "ワークスペース" });
  const guide = page.getByRole("region", { name: "ガイド" });
  const done = page.getByRole("status").filter({ hasText: "できました" });
  await next(page);
  await work.locator("input").first().fill("30");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(done).toBeVisible();
  await next(page);
  await next(page);
  await fill(work, "ジョヴァンニ", 60, "胡椒(アレクサンドリア航海)", 60);
  await work.getByRole("button", { name: /記帳する/ }).click();
  await expect(done).toBeVisible();
  await next(page);
  await next(page);
  await work.getByRole("radio").nth(2).check();
  await fill(work, "ジョヴァンニ", 50, "ワイン(クレタ航海)", 50);
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(done).toBeVisible();
  await next(page);
  await expect(guide.getByRole("heading", { name: "もうけを元手に移す" })).toBeVisible();
  await expect(guide.locator('[data-illustration="coin-pouch"]')).toHaveCount(0);
  await expect(guide.locator('[data-illustration="ledger"]')).toHaveCount(1);
});

test("ヴェネツィア式とパチョーリ ステップ5「絹の口のもうけ」の絵が金貨の袋ではなく帳簿", async ({ page }) => {
  await page.goto("/units/birth-of-double-entry/venetian-method-and-pacioli");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const work = page.getByRole("region", { name: "ワークスペース" });
  const guide = page.getByRole("region", { name: "ガイド" });
  const done = page.getByRole("status").filter({ hasText: "できました" });
  await next(page);
  await next(page);
  await fill(work, "絹(フランドル航海)", 100, "ニッコロ", 100);
  await work.getByRole("button", { name: /記帳する/ }).click();
  await expect(done).toBeVisible();
  await next(page);
  await next(page);
  await expect(guide.getByRole("heading", { name: "絹の口のもうけ" })).toBeVisible();
  await expect(guide.locator('[data-illustration="coin-pouch"]')).toHaveCount(0);
  await expect(guide.locator('[data-illustration="ledger"]')).toHaveCount(1);
});
