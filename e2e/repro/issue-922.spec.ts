import { expect, test, type Page } from "@playwright/test";

// Issue #922: 「減価償却とは何か」ステップ8(2年目の決算)で減価償却費 / 備品減価償却累計額を
// 取得原価の全額600,000で書くと、ステップ5では付く誤解「購入時に全額費用」が付かず汎用文だけが出た
const work = (page: Page) => page.getByRole("region", { name: "ワークスペース" });
const next = (page: Page) => page.getByRole("button", { name: "次へ →" }).click();
const done = (page: Page) =>
  expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();

async function post(page: Page, debit: string, credit: string, amount: number) {
  await work(page).getByLabel("借方の科目1").fill(debit);
  await work(page).getByLabel("借方の金額1").fill(String(amount));
  await work(page).getByLabel("貸方の科目1").fill(credit);
  await work(page).getByLabel("貸方の金額1").fill(String(amount));
  await work(page).getByRole("button", { name: "記帳する", exact: true }).click();
}

async function calc(page: Page, value: string) {
  await work(page).getByPlaceholder(/金額/).fill(value);
  await work(page).getByRole("button", { name: "確認する" }).click();
}

async function expectMisconception(page: Page, title: string) {
  const wrong = page.getByRole("status").filter({ hasText: "もう一歩" });
  await expect(wrong).toBeVisible();
  await expect(wrong).toContainText(`よくある思い込み: ${title}`);
  await expect(wrong).not.toContainText("金額をもう一度確かめましょう");
}

test("2年目の減価償却を全額600,000で書くと、誤解「購入時に全額費用」が付く", async ({ page }) => {
  await page.goto("/units/depreciation/what-is-depreciation");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  await next(page);
  const prediction = { 資産: "decrease", 負債: "none", 純資産: "decrease", 収益: "none", 費用: "increase" };
  for (const [element, value] of Object.entries(prediction)) {
    await page.getByLabel(`${element}の予想`, { exact: true }).selectOption(value);
  }
  await page.getByRole("button", { name: /予想して記帳する/ }).first().click();
  await done(page);
  await next(page);
  await calc(page, "-260000");
  await done(page);
  await next(page);
  await next(page);
  // ステップ5(1年目)では全額600,000に誤解が付くことを先に確かめる
  await post(page, "減価償却費", "備品減価償却累計額", 600000);
  await expectMisconception(page, "購入時に全額費用");
  await post(page, "減価償却費", "備品減価償却累計額", 100000);
  await done(page);
  await next(page);
  const board = work(page).getByRole("group", { name: "仕分けボード" });
  const boxes: [string, string][] = [
    ["備品減価償却累計額", "資産"],
    ["減価償却費", "費用"],
    ["備品", "資産"],
    ["借入金", "負債"],
  ];
  for (const [account, box] of boxes) {
    await board.getByRole("button", { name: new RegExp(`^${account}($|\\s)`) }).first().click();
    await board.getByRole("button", { name: `${box} ← ここに入れる`, exact: true }).click();
  }
  await work(page).getByRole("button", { name: "確認する" }).click();
  await done(page);
  await next(page);
  await calc(page, "500000");
  await done(page);
  await next(page);
  // ステップ8(2年目)でも同じ入力に同じ誤解が付く
  await post(page, "減価償却費", "備品減価償却累計額", 600000);
  await expectMisconception(page, "購入時に全額費用");
});
