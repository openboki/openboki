import { expect, test, type Page } from "@playwright/test";

// 「期中の売却」で、消す累計額を建物減価償却累計額にして記帳すると、
// 車両運搬具・備品・総称には付く誤解「累計額はどの資産の分でもよい」が建物だけ付かず、汎用文だけが出ていた(Issue #836)
type Line = [string, number];
async function post(page: Page, debit: Line[], credit: Line[]) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  const removable = work.locator("button[aria-label='行を削除']:not([disabled])");
  while ((await removable.count()) > 0) await removable.first().click();
  for (const [side, lines] of [["借方", debit], ["貸方", credit]] as const) {
    for (let i = 0; i < lines.length; i++) {
      if (i > 0 && (await work.getByLabel(`${side}の科目${i + 1}`).count()) === 0) {
        await work.getByRole("button", { name: "行を追加" }).nth(side === "借方" ? 0 : 1).click();
      }
      await work.getByLabel(`${side}の科目${i + 1}`).fill(lines[i][0]);
      await work.getByLabel(`${side}の金額${i + 1}`).fill(String(lines[i][1]));
    }
  }
  await page.keyboard.press("Escape");
  await work.getByRole("button", { name: "記帳する" }).click();
}

async function calc(page: Page, value: string) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  await work.getByPlaceholder(/金額/).fill(value);
  await work.getByRole("button", { name: "確認する" }).click();
}

test("期中の売却で建物減価償却累計額を消すと、誤解「累計額はどの資産の分でもよい」が付く", async ({ page }) => {
  await page.goto("/units/depreciation/sale-during-period");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const next = page.getByRole("button", { name: "次へ →" });
  const status = page.getByRole("status");
  const done = status.filter({ hasText: "できました" });
  const miss = status.filter({ hasText: "もう一歩" });

  await next.click();
  await calc(page, "60000");
  await expect(done).toBeVisible();
  await next.click();
  await calc(page, "420000");
  await expect(done).toBeVisible();
  await next.click();

  // ステップ4: マシンの累計額を建物で消す
  await expect(page.getByText("ステップ4 / 8")).toBeVisible();
  await post(page, [["現金", 400000], ["建物減価償却累計額", 240000], ["減価償却費", 60000], ["固定資産売却損", 20000]], [["備品", 720000]]);
  await expect(miss).toContainText("累計額はどの資産の分でもよい");
  await expect(miss).toContainText("建物減価償却累計額");
  await expect(miss).toContainText("備品減価償却累計額");
  await expect(miss).not.toContainText("使っている科目を見直しましょう");

  await post(page, [["現金", 400000], ["備品減価償却累計額", 240000], ["減価償却費", 60000], ["固定資産売却損", 20000]], [["備品", 720000]]);
  await expect(done).toBeVisible();
  await next.click();
  await calc(page, "80000");
  await expect(done).toBeVisible();
  await next.click();
  await calc(page, "12000");
  await expect(done).toBeVisible();
  await next.click();

  // ステップ7: スクーターの累計額を建物で消す
  await expect(page.getByText("ステップ7 / 8")).toBeVisible();
  await post(page, [["未収入金", 210000], ["建物減価償却累計額", 108000], ["減価償却費", 54000]], [["車両運搬具", 360000], ["固定資産売却益", 12000]]);
  await expect(miss).toContainText("累計額はどの資産の分でもよい");
  await expect(miss).toContainText("建物減価償却累計額");
  await expect(miss).toContainText("車両運搬具減価償却累計額");
  await expect(miss).not.toContainText("使っている科目を見直しましょう");
});
