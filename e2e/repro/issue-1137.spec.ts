import { expect, test } from "@playwright/test";

// Issue #1137: 「これは貸倒れ?」の夜逃げの項目は、会社の判断(あきらめた)ではなく
// 回収できないとはっきりした事実で書かれていて、貸倒れの箱に入れると正解になる
test("売掛金が回収できないのステップ6で、夜逃げの項目が事実で書かれ、貸倒れの箱で正解になる", async ({ page }) => {
  await page.goto("/units/bad-debts/bad-debt-loss");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const work = page.getByRole("region", { name: "ワークスペース" });
  const next = () => page.getByRole("button", { name: "次へ →" }).click();
  const done = () => expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  const post = async (debit: [string, number][], credit: [string, number][]) => {
    for (const [side, lines] of [["借方", debit], ["貸方", credit]] as const) {
      for (let i = 0; i < lines.length; i++) {
        if (i > 0) await work.getByRole("button", { name: "行を追加" }).nth(side === "借方" ? 0 : 1).click();
        await work.getByLabel(`${side}の科目${i + 1}`).fill(lines[i][0]);
        await work.getByLabel(`${side}の科目${i + 1}`).press("Escape");
        await work.getByLabel(`${side}の金額${i + 1}`).fill(String(lines[i][1]));
      }
    }
    await work.getByRole("button", { name: "記帳する", exact: true }).click();
    await done();
  };
  await next();
  await post([["売掛金", 30000]], [["売上", 30000]]);
  await next();
  for (const [k, v] of [["資産", "減る"], ["負債", "変わらない"], ["純資産", "減る"], ["収益", "変わらない"], ["費用", "増える"]]) {
    await work.getByLabel(`${k}の予想`, { exact: true }).selectOption({ label: v });
  }
  await work.getByRole("button", { name: "予想して記帳する" }).click();
  await done();
  await next();
  await work.getByPlaceholder(/金額/).fill("-18000");
  await work.getByRole("button", { name: "確認する" }).click();
  await done();
  await next();
  await post([["現金", 20000], ["貸倒損失", 30000]], [["売掛金", 50000]]);
  await next();
  const board = page.getByRole("group", { name: "仕分けボード" });
  await expect(board).toBeVisible();
  // 項目は会社の判断ではなく、回収できないとはっきりした事実で書かれている
  await expect(board.getByRole("button", { name: /あきらめた/ })).toHaveCount(0);
  await expect(board.getByRole("button", { name: /夜逃げ/ })).toContainText("財産も残っていない");
  // 夜逃げの項目は貸倒れの箱に入れると正解になる
  const items: [RegExp, RegExp][] = [
    [/倒産/, /貸倒れとして処理する/],
    [/遅れ/, /貸倒れではない/],
    [/返品/, /貸倒れではない/],
    [/夜逃げ/, /貸倒れとして処理する/],
  ];
  for (const [item, box] of items) {
    await board.getByRole("button", { name: item }).first().click();
    await board.getByRole("button", { name: box }).first().click();
  }
  await page.getByRole("button", { name: "確認する" }).click();
  await done();
});
