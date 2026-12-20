import { expect, test, type Page } from "@playwright/test";

// Issue #1069: 商品以外の後払いと手付金 ステップ5(商品が届く)で、前払金を正しく記帳した学習者が届いた豆を
// 仕入30,000 / 買掛金30,000にすると「よくある思い込み: 手付金を払ったら仕入」が付き、帳簿(前払金10,000)と食い違った。
// 固有文「仕入は豆の全額40,000です」だけにして、誤解の欄を出さない
const URL = "/units/receivables-and-payables/other-receivables-and-payables";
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

test("前払金を記帳済みの学習者に、届いた豆の消し忘れを「手付金を払ったら仕入」と説明しない(ステップ5)", async ({ page }) => {
  await page.goto(URL);
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const next = () => page.getByRole("button", { name: "次へ →" }).click();
  const done = page.getByRole("status").filter({ hasText: "できました" });
  await next();
  await fill(page, [["未収入金", "50000"]], [["備品", "50000"]]);
  await expect(done).toBeVisible();
  await next();
  const names = ["資産", "負債", "純資産", "収益", "費用"];
  const values = ["増える", "増える", "変わらない", "変わらない", "変わらない"];
  for (let i = 0; i < 5; i++) await page.getByLabel(`${names[i]}の予想`, { exact: true }).selectOption({ label: values[i] });
  await page.getByRole("button", { name: "予想して記帳する" }).click();
  await next();
  await fill(page, [["前払金", "10000"]], [["現金", "10000"]]);
  await expect(done).toBeVisible();
  await next();

  await fill(page, [["仕入", "30000"]], [["買掛金", "30000"]]);
  const wrong = page.getByRole("status").filter({ hasText: "もう一歩" });
  await expect(wrong).toBeVisible();
  await expect(wrong).toContainText("仕入は豆の全額40,000です");
  await expect(wrong).not.toContainText("よくある思い込み");
});
