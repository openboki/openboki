import { expect, test, type Page } from "@playwright/test";

// 「返品と運賃」ステップ2〜5で、買掛金・売掛金の代わりに未払金・未収入金を書くと、
// 既存の誤解「商品の後払いも未収入金・未払金」が付かず汎用文だけが出ていた
type Line = [string, number];

async function fill(page: Page, debit: Line[], credit: Line[]) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  for (const [side, lines] of [["借方", debit], ["貸方", credit]] as const) {
    for (let i = 0; i < lines.length; i++) {
      if (i > 0) await work.getByRole("button", { name: "行を追加" }).nth(side === "借方" ? 0 : 1).click();
      await work.getByLabel(`${side}の科目${i + 1}`).fill(lines[i][0]);
      await work.getByLabel(`${side}の金額${i + 1}`).fill(String(lines[i][1]));
    }
  }
  await work.getByRole("button", { name: "記帳する" }).click();
}

async function clear(page: Page) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  const removable = work.locator("button[aria-label='行を削除']:not([disabled])");
  while ((await removable.count()) > 0) await removable.first().click();
  for (const side of ["借方", "貸方"]) {
    await work.getByLabel(`${side}の科目1`).fill("");
    await work.getByLabel(`${side}の金額1`).fill("");
  }
}

test("掛けの仕入・売上と返品で未払金・未収入金を書くと、商品の後払いの誤解が付く", async ({ page }) => {
  await page.goto("/units/merchandise/returns-and-costs");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  await page.getByRole("button", { name: "次へ →" }).click();
  const status = page.getByRole("status").filter({ hasText: "もう一歩" });
  // [誤答の借方, 誤答の貸方, 正答の借方, 正答の貸方]
  const cases: [Line[], Line[], Line[], Line[]][] = [
    [[["仕入", 52000]], [["未払金", 50000], ["現金", 2000]], [["仕入", 52000]], [["買掛金", 50000], ["現金", 2000]]],
    [[["未払金", 10000]], [["仕入", 10000]], [["買掛金", 10000]], [["仕入", 10000]]],
    [[["未収入金", 30000], ["発送費", 1500]], [["売上", 30000], ["現金", 1500]], [["売掛金", 30000], ["発送費", 1500]], [["売上", 30000], ["現金", 1500]]],
    [[["売上", 5000]], [["未収入金", 5000]], [["売上", 5000]], [["売掛金", 5000]]],
  ];
  for (const [wd, wc, rd, rc] of cases) {
    await fill(page, wd, wc);
    await expect(status).toContainText("商品の後払いも未収入金・未払金");
    await clear(page);
    await fill(page, rd, rc);
    await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
    await page.getByRole("button", { name: "次へ →" }).click();
  }
});
