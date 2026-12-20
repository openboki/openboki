import { expect, test, type Locator } from "@playwright/test";

// Issue #1007: 細かい支払いを任せるは、報告と補給を同時にする仕訳(費用 / 当座預金)をステップ6で見せるだけで、
// 学習者が書く課題が無く、最後の課題が4科目の仕分けで終わっていた。
// ステップ8を、その場で補給する取引の記帳に置き換える。ステップ6は読むだけのまま
test("細かい支払いを任せる ステップ8: 報告と補給を同時にする仕訳を書き、相手を小口現金にすると誤解の説明が出る", async ({ page }) => {
  await page.goto("/units/cash-and-deposits/petty-cash");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 8000 }).catch(() => {});
  const guide = page.getByRole("region", { name: "ガイド" });
  const ws = page.getByRole("region", { name: "ワークスペース" });
  const status = page.getByRole("status").filter({ hasText: /もう一歩|できました/ });
  const next = () => page.getByRole("button", { name: "次へ →" }).click();
  const fillSide = async (side: "借方" | "貸方", lines: [string, number][]) => {
    for (const [i, [account, amount]] of lines.entries()) {
      if (i > 0) await ws.getByRole("button", { name: "行を追加" }).nth(side === "借方" ? 0 : 1).click();
      const field: Locator = ws.getByLabel(`${side}の科目${i + 1}`);
      await field.fill(account);
      await field.press("Escape");
      await ws.getByLabel(`${side}の金額${i + 1}`).fill(String(amount));
    }
  };
  const post = async (debit: [string, number][], credit: [string, number][]) => {
    await fillSide("借方", debit);
    await fillSide("貸方", credit);
    await ws.getByRole("button", { name: "記帳する", exact: true }).click();
  };

  await next();
  await post([["小口現金", 30000]], [["当座預金", 30000]]);
  await expect(status).toContainText("できました");
  await next();
  await next();
  await post([["通信費", 4000], ["消耗品費", 6500], ["旅費交通費", 2000]], [["小口現金", 12500]]);
  await expect(status).toContainText("できました");
  await next();
  for (const k of ["資産", "負債", "純資産", "収益", "費用"]) await ws.getByLabel(`${k}の予想`, { exact: true }).selectOption({ label: "変わらない" });
  await ws.getByRole("button", { name: "予想して記帳する" }).click();
  await expect(status).toContainText("できました");
  await next();

  // ステップ6は読むだけのまま
  await expect(page.getByText("ステップ6 / 9")).toBeVisible();
  await expect(guide.getByText("1つの仕訳にまとめます。", { exact: false })).toBeVisible();
  await expect(ws.getByRole("button", { name: /記帳する|確認する/ })).toHaveCount(0);
  await next();
  await ws.getByPlaceholder("金額(円)").fill("72500");
  await ws.getByRole("button", { name: "確認する" }).click();
  await expect(status).toContainText("できました");
  await next();

  // ステップ8: 仕分けではなく、その場で補給する取引の記帳
  await expect(page.getByText("ステップ8 / 9")).toBeVisible();
  await expect(guide).toContainText("その場で、使った分の小切手を振り出して補給しました");
  await expect(page.getByRole("group", { name: "仕分けボード" })).toHaveCount(0);
  await expect(ws.getByRole("button", { name: "記帳する", exact: true })).toBeVisible();

  // 相手を小口現金にすると、同時の補給でも小口現金を減らす誤解が出る
  const expenses: [string, number][] = [["通信費", 3000], ["消耗品費", 4500], ["旅費交通費", 2500]];
  await post(expenses, [["小口現金", 10000]]);
  await expect(status).toContainText("もう一歩");
  await expect(status).toContainText("小口現金は30,000のまま動きません");
  await expect(status).toContainText("よくある思い込み: 同時に補給しても小口現金を減らす");

  const credit = ws.getByLabel("貸方の科目1");
  await credit.fill("当座預金");
  await credit.press("Escape");
  await ws.getByRole("button", { name: "記帳する", exact: true }).click();
  await expect(status).toContainText("できました");
  await expect(status).toContainText("当座預金は62,500に減りました");
  await next();
  await expect(page.getByText("ステップ9 / 9")).toBeVisible();
});
