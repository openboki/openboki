import { expect, test, type Page } from "@playwright/test";

// Issue #1088: 返品と運賃のステップ2で、お店が負担する仕入の運賃2,000を発送費以外の費用
// (旅費交通費・通信費・雑損・消耗品費)にすると、誤解「仕入の運賃を別の費用にする」が付かず汎用文だけが出た
const URL = "/units/merchandise/returns-and-costs";
const GENERIC = /5つの要素の動きは合っています|まだ合っていません。結果の表で/;

type Line = [string, string];

async function fill(page: Page, debit: Line[], credit: Line[]) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  const removable = work.locator("button[aria-label='行を削除']:not([disabled])");
  while ((await removable.count()) > 0) await removable.first().click();
  for (const [side, lines] of [["借方", debit], ["貸方", credit]] as const) {
    for (let i = 0; i < lines.length; i++) {
      if (i > 0) await work.getByRole("button", { name: "行を追加" }).nth(side === "借方" ? 0 : 1).click();
      await work.getByLabel(`${side}の科目${i + 1}`).fill(lines[i][0]);
      await work.getByLabel(`${side}の金額${i + 1}`).fill(lines[i][1]);
    }
  }
  await work.getByRole("button", { name: "記帳する" }).click();
}

test("仕入の運賃を発送費以外の費用にしても、誤解「仕入の運賃を別の費用にする」が付く", async ({ page }) => {
  await page.goto(URL);
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  await page.getByRole("button", { name: "次へ →" }).click();
  const wrong = page.getByRole("status").filter({ hasText: "もう一歩" });

  // 従来の発送費の案内は変わらない
  await fill(page, [["仕入", "50000"], ["発送費", "2000"]], [["買掛金", "50000"], ["現金", "2000"]]);
  await expect(wrong).toBeVisible();
  await expect(wrong).toContainText("発送費ではなく、仕入に含めて52,000にしましょう");
  await expect(wrong).toContainText("よくある思い込み: 仕入の運賃を別の費用にする");

  for (const account of ["旅費交通費", "通信費", "雑損", "消耗品費"]) {
    await fill(page, [["仕入", "50000"], [account, "2000"]], [["買掛金", "50000"], ["現金", "2000"]]);
    await expect(wrong).toBeVisible();
    await expect(wrong).toContainText("よくある思い込み: 仕入の運賃を別の費用にする");
    await expect(wrong).toContainText("仕入に含めて52,000");
    await expect(wrong).not.toContainText(GENERIC);
  }
});
