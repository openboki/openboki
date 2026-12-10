import { expect, test } from "@playwright/test";

// 「減価償却とは何か」ステップ8(2年目の決算)で減価償却費 / 備品減価償却累計額を累計の200,000で書くと、
// 1年分と累計額の取り違えに触れず「金額をもう一度確かめましょう」だけが出ていた(Issue #704)
test("2年目の減価償却を累計の200,000で書くと、1年分と累計額の取り違えに触れる説明が出る", async ({ page }) => {
  const work = page.getByRole("region", { name: "ワークスペース" });
  const next = () => page.getByRole("button", { name: "次へ →" }).click();
  const done = () => expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  const post = async (debit: [string, number], credit: [string, number]) => {
    await work.getByLabel("借方の科目1").fill(debit[0]);
    await work.getByLabel("借方の金額1").fill(String(debit[1]));
    await work.getByLabel("貸方の科目1").fill(credit[0]);
    await work.getByLabel("貸方の金額1").fill(String(credit[1]));
    await work.getByRole("button", { name: /記帳する/ }).first().click();
  };
  const calc = async (v: string) => {
    await work.getByPlaceholder(/金額/).fill(v);
    await work.getByRole("button", { name: "確認する" }).click();
  };
  await page.goto("/units/depreciation/what-is-depreciation");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  await next();
  for (const [k, v] of Object.entries({ 資産: "decrease", 負債: "none", 純資産: "decrease", 収益: "none", 費用: "increase" })) {
    await page.getByLabel(`${k}の予想`, { exact: true }).selectOption(v);
  }
  await page.getByRole("button", { name: /予想して記帳する/ }).first().click();
  await done();
  await next();
  await calc("-260000");
  await done();
  await next();
  await next();
  await post(["減価償却費", 100000], ["備品減価償却累計額", 100000]);
  await done();
  await next();
  const board = work.getByRole("group", { name: "仕分けボード" });
  for (const [a, box] of [["備品減価償却累計額", "資産"], ["減価償却費", "費用"], ["備品", "資産"], ["借入金", "負債"]]) {
    await board.getByRole("button", { name: new RegExp(`^${a}($|\\s)`) }).first().click();
    await board.getByRole("button", { name: new RegExp(box) }).first().click();
  }
  await work.getByRole("button", { name: "確認する" }).click();
  await done();
  await next();
  await calc("500000");
  await done();
  await next();
  await post(["減価償却費", 200000], ["備品減価償却累計額", 200000]);
  const status = page.getByRole("status").filter({ hasText: "もう一歩" });
  await expect(status).toBeVisible();
  await expect(status).not.toContainText("科目は合っています。金額をもう一度確かめましょう。");
  await expect(status).toContainText("1年分の100,000");
  await expect(status).toContainText("よくある思い込み: 累計額を1年分にする");
});
