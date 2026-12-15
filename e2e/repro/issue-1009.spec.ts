import { expect, test, type Page } from "@playwright/test";

// 返品と運賃で現金の行を普通預金と書くと、ステップ2・3・4・5のどれでも汎用文だけで、誤解が付かなかった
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

async function expectMisconception(page: Page, title: string) {
  const wrong = page.getByRole("status").filter({ hasText: "もう一歩" });
  await expect(wrong).toBeVisible();
  await expect(wrong).toContainText(`よくある思い込み: ${title}`);
  await expect(wrong).not.toContainText(GENERIC);
}

async function solveAndNext(page: Page, debit: Line[], credit: Line[]) {
  await fill(page, debit, credit);
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  await page.getByRole("button", { name: "次へ →" }).click();
}

test("現金の行を普通預金と書くと、ステップ2・3・4・5のそれぞれで誤解が付く", async ({ page }) => {
  await page.goto(URL);
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  await page.getByRole("button", { name: "次へ →" }).click();

  await fill(page, [["仕入", "52000"]], [["買掛金", "50000"], ["普通預金", "2000"]]);
  await expectMisconception(page, "現金と普通預金の取り違え");
  await solveAndNext(page, [["仕入", "52000"]], [["買掛金", "50000"], ["現金", "2000"]]);

  await fill(page, [["普通預金", "10000"]], [["仕入", "10000"]]);
  await expectMisconception(page, "掛けで買っても現金が減る");
  await solveAndNext(page, [["買掛金", "10000"]], [["仕入", "10000"]]);

  await fill(page, [["売掛金", "30000"], ["発送費", "1500"]], [["売上", "30000"], ["普通預金", "1500"]]);
  await expectMisconception(page, "現金と普通預金の取り違え");
  await solveAndNext(page, [["売掛金", "30000"], ["発送費", "1500"]], [["売上", "30000"], ["現金", "1500"]]);

  await fill(page, [["売上", "5000"]], [["普通預金", "5000"]]);
  await expectMisconception(page, "売掛金は現金");
});
