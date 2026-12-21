import { expect, test } from "@playwright/test";

// 「商品以外の後払いと手付金」ステップ7で、豆の買掛金を手付金を差し引かず40,000で足した225,000を答えると、
// ステップ5で付く誤解「手付金を消さずに買掛金を全額にする」が付かず汎用文だけが出ていた
test("負債の合計を買掛金を全額で数えた225,000と答えると、手付金を差し引かない誤解の説明が出る", async ({ page }) => {
  const work = page.getByRole("region", { name: "ワークスペース" });
  const next = () => page.getByRole("button", { name: "次へ →" }).click();
  const done = () => expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  const post = async (debit: [string, number][], credit: [string, number][]) => {
    for (const [side, lines] of [["借方", debit], ["貸方", credit]] as const) {
      for (let i = 0; i < lines.length; i++) {
        if (i > 0) await work.getByRole("button", { name: "行を追加" }).nth(side === "借方" ? 0 : 1).click();
        await work.getByLabel(`${side}の科目${i + 1}`).fill(lines[i][0]);
        await work.getByLabel(`${side}の金額${i + 1}`).fill(String(lines[i][1]));
      }
    }
    await work.getByRole("button", { name: /記帳する/ }).first().click();
  };
  const predict = async () => {
    for (const [k, v] of Object.entries({ 資産: "increase", 負債: "increase", 純資産: "none", 収益: "none", 費用: "none" })) {
      await page.getByLabel(`${k}の予想`, { exact: true }).selectOption(v);
    }
    await page.getByRole("button", { name: /予想して記帳する/ }).first().click();
  };
  await page.goto("/units/receivables-and-payables/other-receivables-and-payables");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  await next();
  await post([["未収入金", 50000]], [["備品", 50000]]);
  await done();
  await next();
  await predict();
  await done();
  await next();
  await post([["前払金", 10000]], [["現金", 10000]]);
  await done();
  await next();
  await post([["仕入", 40000]], [["前払金", 10000], ["買掛金", 30000]]);
  await done();
  await next();
  await predict();
  await done();
  await next();
  await expect(page.getByText("ステップ7 / 9")).toBeVisible();
  await work.getByPlaceholder(/金額/).fill("225000");
  await work.getByRole("button", { name: "確認する" }).click();
  const status = page.getByRole("status").filter({ hasText: "もう一歩" });
  await expect(status).toBeVisible();
  await expect(status).not.toContainText("計算の式と、使う数字をもう一度確かめましょう。");
  await expect(status).toContainText("手付金");
  await expect(page.getByText("手付金を消さずに買掛金を全額にする")).toBeVisible();
});
