import { expect, test, type Page } from "@playwright/test";

// Issue #892: 手付金の仕訳で借方を仮払金・立替金にする、予約額40,000を前払金にして差額を買掛金にする、
// 商品の届いた日に買掛金を売掛金と書くと、誤解の説明が無く汎用文だけが出ていた(商品以外の後払いと手付金 ステップ4・5)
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

test("手付金の仕訳で仮払金・立替金・予約額全額・売掛金と取り違えると誤解の説明が出る", async ({ page }) => {
  await page.goto("/units/receivables-and-payables/other-receivables-and-payables");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const next = () => page.getByRole("button", { name: "次へ →" }).click();
  const wrong = page.getByRole("status").filter({ hasText: "もう一歩" });
  const done = page.getByRole("status").filter({ hasText: "できました" });

  await next();
  await fill(page, [["未収入金", "50000"]], [["備品", "50000"]]);
  await expect(done).toBeVisible();
  await next();
  const predict = { 資産: "増える", 負債: "増える", 純資産: "変わらない", 収益: "変わらない", 費用: "変わらない" };
  for (const [k, v] of Object.entries(predict)) await page.getByLabel(`${k}の予想`, { exact: true }).selectOption({ label: v });
  await page.getByRole("button", { name: "予想して記帳する" }).click();
  await next();

  for (const [debit, credit] of [
    [[["仮払金", "10000"]], [["現金", "10000"]]],
    [[["立替金", "10000"]], [["現金", "10000"]]],
    [[["前払金", "40000"]], [["現金", "10000"], ["買掛金", "30000"]]],
  ] as [Line[], Line[]][]) {
    await fill(page, debit, credit);
    await expect(wrong).toBeVisible();
    await expect(wrong).toContainText("よくある思い込み");
    await expect(wrong).not.toContainText(GENERIC);
  }

  await fill(page, [["前払金", "10000"]], [["現金", "10000"]]);
  await expect(done).toBeVisible();
  await next();

  for (const credit of [
    [["前払金", "10000"], ["売掛金", "30000"]],
    [["仮払金", "10000"], ["買掛金", "30000"]],
  ] as Line[][]) {
    await fill(page, [["仕入", "40000"]], credit);
    await expect(wrong).toBeVisible();
    await expect(wrong).toContainText("よくある思い込み");
    await expect(wrong).not.toContainText(GENERIC);
  }
});
