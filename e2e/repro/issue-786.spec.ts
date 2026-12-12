import { expect, test, type Page } from "@playwright/test";

// Issue #786: 「結果の貸借対照表を見ずに」計算させる金額が、手前のステップの本文や正解の文に書かれていた。
// 小切手で払うはステップ4の正解の文から残高を外し、細かい支払いを任せるはステップ7で本文に出ていない当座預金の残高を問う
const work = (page: Page) => page.getByRole("region", { name: "ワークスペース" });
const guide = (page: Page) => page.getByRole("region", { name: "ガイド" });
const next = (page: Page) => page.getByRole("button", { name: "次へ →" });

async function fill(page: Page, side: string, n: number, account: string, amount: string) {
  await work(page).getByLabel(`${side}の科目${n}`).fill(account);
  await page.keyboard.press("Escape");
  await work(page).getByLabel(`${side}の金額${n}`).fill(amount);
}

async function post(page: Page, debit: [string, string][], credit: [string, string][]) {
  for (const [i, line] of debit.entries()) {
    if (i > 0) {
      await work(page).getByRole("button", { name: "行を追加" }).first().click();
      await page.keyboard.press("Escape");
    }
    await fill(page, "借方", i + 1, ...line);
  }
  for (const [i, line] of credit.entries()) await fill(page, "貸方", i + 1, ...line);
  await work(page).getByRole("button", { name: "記帳する" }).click();
  await expect(page.getByText("できました", { exact: true })).toBeVisible();
}

async function predict(page: Page, answer: Record<string, string>) {
  for (const [el, change] of Object.entries(answer)) await work(page).getByLabel(`${el}の予想`, { exact: true }).selectOption(change);
  await work(page).getByRole("button", { name: "予想して記帳する" }).click();
  await expect(page.getByText("できました", { exact: true })).toBeVisible();
}

/** ガイドの本文と採点の文に金額が出ていない。結果の貸借対照表に出るのはよい */
async function expectNotTold(page: Page, amount: string) {
  await expect(guide(page).getByText(amount)).toHaveCount(0);
  await expect(page.getByRole("status").filter({ hasText: amount })).toHaveCount(0);
}

async function answerCalc(page: Page, value: string) {
  await work(page).getByPlaceholder("金額(円)").fill(value);
  await work(page).getByRole("button", { name: "確認する" }).click();
}

test("小切手で払う: ステップ6で計算する115,000を、ステップ4・5の正解の文に書かない", async ({ page }) => {
  await page.goto("/units/cash-and-deposits/checking-account");
  await next(page).click();
  await post(page, [["当座預金", "200000"]], [["普通預金", "200000"]]);
  await next(page).click();
  await predict(page, { 資産: "decrease", 負債: "decrease", 純資産: "none", 収益: "none", 費用: "none" });
  await next(page).click();
  await post(page, [["仕入", "25000"]], [["当座預金", "25000"]]);
  await expect(page.getByRole("status").filter({ hasText: "振り出すたびに" })).toBeVisible();
  await expectNotTold(page, "115,000");
  await next(page).click();
  await post(page, [["現金", "30000"]], [["売上", "30000"]]);
  await expectNotTold(page, "115,000");
  await next(page).click();
  await expect(guide(page)).toContainText("いまの当座預金の残高はいくらですか");
  await answerCalc(page, "115000");
  await expect(page.getByText("できました", { exact: true })).toBeVisible();
});

test("細かい支払いを任せる: ステップ7は本文に出ていない当座預金の残高を問い、誤答に誤解の説明が付く", async ({ page }) => {
  await page.goto("/units/cash-and-deposits/petty-cash");
  await next(page).click();
  await post(page, [["小口現金", "30000"]], [["当座預金", "30000"]]);
  await next(page).click();
  await next(page).click();
  await post(page, [["通信費", "4000"], ["消耗品費", "6500"], ["旅費交通費", "2000"]], [["小口現金", "12500"]]);
  await next(page).click();
  await predict(page, { 資産: "none", 負債: "none", 純資産: "none", 収益: "none", 費用: "none" });
  await next(page).click();
  await next(page).click();
  await expect(page.getByText("ステップ7 / 9")).toBeVisible();
  await expect(guide(page)).toContainText("補給が終わったあとの当座預金の残高はいくらですか");
  await expect(guide(page)).not.toContainText("72,500");
  // 報告のときにも当座預金を減らした誤答
  await answerCalc(page, "60000");
  await expect(page.getByText("もう一歩", { exact: true })).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: "報告を受けたときに減ったのは" })).toBeVisible();
  await answerCalc(page, "72500");
  await expect(page.getByText("できました", { exact: true })).toBeVisible();
});
