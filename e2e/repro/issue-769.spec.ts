import { expect, test, type Page } from "@playwright/test";

// Issue #769: 期中の売却で、累計額に積んでから消す合算形のまま売却損・売却益の行を書かずに記帳すると、
// 貸借が合わないのに「考え方は合っています」とだけ出て差額の書き漏れに触れなかった(ステップ4・7)
const work = (page: Page) => page.getByRole("region", { name: "ワークスペース" });

type Line = [account: string, amount: string];

async function fillSide(page: Page, side: "借方" | "貸方", lines: Line[]) {
  for (const [i, [account, amount]] of lines.entries()) {
    if (i > 0) await work(page).getByRole("button", { name: "行を追加" }).nth(side === "借方" ? 0 : 1).click();
    await work(page).getByLabel(`${side}の科目${i + 1}`).fill(account);
    await work(page).getByLabel(`${side}の金額${i + 1}`).fill(amount);
  }
}

async function post(page: Page, debit: Line[], credit: Line[]) {
  await fillSide(page, "借方", debit);
  await fillSide(page, "貸方", credit);
  await work(page).getByRole("button", { name: "記帳する" }).click();
}

async function answerCalc(page: Page, value: string) {
  await page.getByRole("button", { name: "次へ →" }).click();
  await work(page).getByPlaceholder(/金額/).fill(value);
  await work(page).getByRole("button", { name: "確認する" }).click();
  await expect(page.getByText("できました", { exact: true })).toBeVisible();
}

async function gotoStep4(page: Page) {
  await page.goto("/units/depreciation/sale-during-period");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  await answerCalc(page, "60000");
  await answerCalc(page, "420000");
  await page.getByRole("button", { name: "次へ →" }).click();
  await expect(page.getByText("ステップ4 / 8")).toBeVisible();
}

test("ステップ4: 合算形で売却損の行が無く貸借が合わないとき、不一致と売却損20,000の書き漏れを言う", async ({ page }) => {
  await gotoStep4(page);
  await post(page, [["現金", "400000"], ["備品減価償却累計額", "300000"], ["減価償却費", "60000"]], [["備品", "720000"], ["備品減価償却累計額", "60000"]]);
  const status = page.getByRole("status").filter({ hasText: "もう一歩" });
  await expect(status).toBeVisible();
  await expect(status).toContainText("760,000と右の合計780,000がそろっていません");
  await expect(status).toContainText("固定資産売却損として左に足しましょう");
  await expect(status).not.toContainText("合わせると、この形になります");
});

test("ステップ4: 売却損の行を含み貸借の合う合算形は、これまでどおり考え方を認める", async ({ page }) => {
  await gotoStep4(page);
  await post(
    page,
    [["現金", "400000"], ["備品減価償却累計額", "300000"], ["減価償却費", "60000"], ["固定資産売却損", "20000"]],
    [["備品", "720000"], ["備品減価償却累計額", "60000"]],
  );
  const status = page.getByRole("status").filter({ hasText: "もう一歩" });
  await expect(status).toBeVisible();
  await expect(status).toContainText("考え方は合っています");
  await expect(status).toContainText("合わせると、この形になります");
});

test("ステップ7: 合算形で売却益の行が無く貸借が合わないとき、不一致と売却益12,000の書き漏れを言う", async ({ page }) => {
  await gotoStep4(page);
  await post(page, [["現金", "400000"], ["備品減価償却累計額", "240000"], ["減価償却費", "60000"], ["固定資産売却損", "20000"]], [["備品", "720000"]]);
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  await answerCalc(page, "80000");
  await answerCalc(page, "12000");
  await page.getByRole("button", { name: "次へ →" }).click();
  await expect(page.getByText("ステップ7 / 8")).toBeVisible();
  await post(
    page,
    [["未収入金", "210000"], ["車両運搬具減価償却累計額", "162000"], ["減価償却費", "54000"]],
    [["車両運搬具", "360000"], ["車両運搬具減価償却累計額", "54000"]],
  );
  const status = page.getByRole("status").filter({ hasText: "もう一歩" });
  await expect(status).toBeVisible();
  await expect(status).toContainText("426,000と右の合計414,000がそろっていません");
  await expect(status).toContainText("固定資産売却益として右に足しましょう");
  await expect(status).not.toContainText("合わせると、この形になります");
});
