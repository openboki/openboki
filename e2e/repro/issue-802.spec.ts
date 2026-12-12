import { expect, test, type Page } from "@playwright/test";

// Issue #802: ステップ8で2年目の減価償却を記帳すると、損益計算書は2年分の減価償却費200,000と1年分の売上を並べて
// 「当期純利益 140,000」と出る。期を締める機能はM2まで無いので、本文で合算の表であることを断り、
// 成功文で200,000と「毎年100,000ずつ」の関係を説明する(運営者の決定: 方針(c))
const work = (page: Page) => page.getByRole("region", { name: "ワークスペース" });
const guide = (page: Page) => page.getByRole("region", { name: "ガイド" });
const next = (page: Page) => page.getByRole("button", { name: "次へ →" });
const done = (page: Page) => expect(page.getByText("できました", { exact: true })).toBeVisible();

async function fill(page: Page, side: string, n: number, account: string, amount: string) {
  await work(page).getByLabel(`${side}の科目${n}`).fill(account);
  await page.keyboard.press("Escape");
  await work(page).getByLabel(`${side}の金額${n}`).fill(amount);
}

async function post(page: Page) {
  await fill(page, "借方", 1, "減価償却費", "100000");
  await fill(page, "貸方", 1, "備品減価償却累計額", "100000");
  await work(page).getByRole("button", { name: "記帳する" }).click();
  await done(page);
}

async function calc(page: Page, value: string) {
  await work(page).getByPlaceholder("金額(円)").fill(value);
  await work(page).getByRole("button", { name: "確認する" }).click();
  await done(page);
}

test("減価償却とは何か ステップ8: 損益計算書が合算の表で1期分の利益ではないことを本文と成功文が断る", async ({ page }) => {
  await page.goto("/units/depreciation/what-is-depreciation");
  const later = page.getByRole("button", { name: "今はしない" });
  if (await later.isVisible().catch(() => false)) await later.click();

  await next(page).click();
  for (const [el, change] of Object.entries({ 資産: "decrease", 負債: "none", 純資産: "decrease", 収益: "none", 費用: "increase" }))
    await work(page).getByLabel(`${el}の予想`, { exact: true }).selectOption(change);
  await work(page).getByRole("button", { name: "予想して記帳する" }).click();
  await done(page);
  await next(page).click();
  await calc(page, "-260000");
  await next(page).click();
  await next(page).click();
  await post(page);
  await next(page).click();

  const board = page.getByRole("group", { name: "仕分けボード" });
  for (const [item, box] of Object.entries({ 備品減価償却累計額: "資産", 減価償却費: "費用", 備品: "資産", 借入金: "負債" })) {
    await board.getByRole("button", { name: item, exact: true }).click();
    await board.getByRole("button", { name: `${box} ← ここに入れる`, exact: true }).click();
  }
  await work(page).getByRole("button", { name: "確認する" }).click();
  await done(page);
  await next(page).click();
  await calc(page, "500000");
  await next(page).click();

  // ステップ8の本文: 足されているのは減価償却費だけで、2年目の売上・家賃は無く、表の当期純利益は1期分の利益ではない
  await expect(page.getByText("ステップ8 / 9")).toBeVisible();
  const body = await guide(page).innerText();
  expect(body).toMatch(/2年目の売上[\s\S]*(入っていません|ありません)/);
  expect(body).toMatch(/当期純利益[\s\S]*(1年分|1期分|どの1年)[\s\S]*(ではありません|ではない)/);

  // 成功文: 表の減価償却費200,000は2回分で、2年目の費用は100,000
  await post(page);
  const success = await page.getByRole("status").filter({ hasText: "できました" }).innerText();
  expect(success).toMatch(/200,000[\s\S]*(2年分|2回分|1年目と2年目)[\s\S]*100,000/);
});
