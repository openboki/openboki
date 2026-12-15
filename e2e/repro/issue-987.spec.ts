import { expect, test, type Page } from "@playwright/test";

// 手付金を普通預金・前受金で払う、届いた豆の右を前払金40,000や借入金にする、貸借を逆にすると、既存の誤解があるのに汎用文だけが出た(商品以外の後払いと手付金 ステップ4・5)
const URL = "/units/receivables-and-payables/other-receivables-and-payables";
const GENERIC = /5つの要素の動きは合っています|まだ合っていません。結果の表で|借方と貸方が逆です/;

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

async function predict(page: Page, values: string[]) {
  const names = ["資産", "負債", "純資産", "収益", "費用"];
  for (let i = 0; i < 5; i++) await page.getByLabel(`${names[i]}の予想`, { exact: true }).selectOption({ label: values[i] });
  await page.getByRole("button", { name: "予想して記帳する" }).click();
}

async function expectMisconception(page: Page, title: string) {
  const wrong = page.getByRole("status").filter({ hasText: "もう一歩" });
  await expect(wrong).toBeVisible();
  await expect(wrong).toContainText(`よくある思い込み: ${title}`);
  await expect(wrong).not.toContainText(GENERIC);
}

test("手付金を払う・商品が届くステップの誤答に既存の誤解が付く(ステップ4・5)", async ({ page }) => {
  await page.goto(URL);
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const next = () => page.getByRole("button", { name: "次へ →" }).click();
  const done = page.getByRole("status").filter({ hasText: "できました" });
  await next();
  await fill(page, [["未収入金", "50000"]], [["備品", "50000"]]);
  await expect(done).toBeVisible();
  await next();
  await predict(page, ["増える", "増える", "変わらない", "変わらない", "変わらない"]);
  await next();

  // ステップ4 手付金を払う
  await fill(page, [["前払金", "10000"]], [["普通預金", "10000"]]);
  await expectMisconception(page, "現金と普通預金の取り違え");
  await fill(page, [["前払金", "10000"]], [["前受金", "10000"]]);
  await expectMisconception(page, "前払金と前受金の取り違え");
  await fill(page, [["前払金", "10000"]], [["現金", "10000"]]);
  await expect(done).toBeVisible();
  await next();

  // ステップ5 商品が届く
  await fill(page, [["仕入", "40000"]], [["前払金", "40000"]]);
  await expectMisconception(page, "予約額を手付金にする");
  await fill(page, [["仕入", "40000"]], [["前払金", "10000"], ["借入金", "30000"]]);
  await expectMisconception(page, "後で払う代金も借入金");
  await fill(page, [["前払金", "10000"], ["買掛金", "30000"]], [["仕入", "40000"]]);
  await expectMisconception(page, "お金が出ていく側を左に書く");
});
