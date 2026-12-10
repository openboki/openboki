import { expect, test, type Page } from "@playwright/test";

// 「細かい支払いを任せる」ステップ8の仕分けボードで通信費・旅費交通費を資産の箱に入れると、科目の説明文だけが出て
// 「よくある思い込み」(誤解)が付かなかった。task.misconceptionsが小口現金 → 費用の1件だけだった(Issue #703)
const UNIT = "/units/cash-and-deposits/petty-cash";

const done = (page: Page) => expect(page.getByRole("status").getByText("できました", { exact: true })).toBeVisible();

const post = async (page: Page, debit: [string, string][], credit: [string, string][]) => {
  for (const [side, lines] of [["借方", debit], ["貸方", credit]] as const) {
    for (let i = 0; i < lines.length; i++) {
      if (i > 0) await page.getByRole("button", { name: "行を追加" }).nth(side === "借方" ? 0 : 1).click();
      await page.getByLabel(`${side}の科目${i + 1}`).fill(lines[i][0]);
      await page.getByLabel(`${side}の金額${i + 1}`).fill(lines[i][1]);
    }
  }
  await page.getByRole("button", { name: "記帳する" }).click();
  await done(page);
};

test("仕分けで通信費・旅費交通費を資産に入れると「よくある思い込み」が出る", async ({ page }) => {
  await page.goto(UNIT);
  const next = page.getByRole("button", { name: "次へ →" });
  await next.click({ timeout: 15000 });
  await post(page, [["小口現金", "30000"]], [["当座預金", "30000"]]);
  await next.click();
  await next.click();
  await post(page, [["通信費", "4000"], ["消耗品費", "6500"], ["旅費交通費", "2000"]], [["小口現金", "12500"]]);
  await next.click();
  for (const name of ["資産", "負債", "純資産", "収益", "費用"]) {
    await page.getByLabel(`${name}の予想`, { exact: true }).selectOption("none");
  }
  await page.getByRole("button", { name: "予想して記帳する" }).click();
  await done(page);
  await next.click();
  await next.click();
  await page.getByPlaceholder("金額(円)").fill("30000");
  await page.getByRole("button", { name: "確認する" }).click();
  await done(page);
  await next.click();
  await expect(page.getByText("ステップ8 / 9")).toBeVisible();

  const board = page.getByRole("group", { name: "仕分けボード" });
  for (const account of ["小口現金", "当座預金", "通信費", "旅費交通費"]) {
    await board.getByRole("button", { name: account, exact: true }).click();
    await board.locator("button", { hasText: /^\S+ 資産( ←|$)/ }).first().click();
  }
  await page.getByRole("button", { name: "確認する" }).click();
  const status = page.getByRole("status").filter({ hasText: "もう一歩" });
  await expect(status).toBeVisible();
  await expect(status).toContainText("よくある思い込み: 費用と資産の混同");
});
