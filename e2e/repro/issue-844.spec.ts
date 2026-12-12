import { expect, test, type Page } from "@playwright/test";

// Issue #844: ふりかえり(ステップ9)の1つ目のポイント「減価償却ではお金は動かない」が、正解で進むとそれまでのどのステップにも出なかった。
// ステップ5の成功文で、現金が変わらずお金はマシンを買ったときに出ていることを言う
const work = (page: Page) => page.getByRole("region", { name: "ワークスペース" });
const guide = (page: Page) => page.getByRole("region", { name: "ガイド" });
const next = (page: Page) => page.getByRole("button", { name: "次へ →" });
const done = (page: Page) => expect(page.getByText("できました", { exact: true })).toBeVisible();

async function fill(page: Page, side: string, n: number, account: string, amount: string) {
  await work(page).getByLabel(`${side}の科目${n}`).fill(account);
  await page.keyboard.press("Escape");
  await work(page).getByLabel(`${side}の金額${n}`).fill(amount);
}

async function post(page: Page, debit: [string, string], credit: [string, string]) {
  await fill(page, "借方", 1, ...debit);
  await fill(page, "貸方", 1, ...credit);
  await work(page).getByRole("button", { name: "記帳する" }).click();
}

async function calc(page: Page, value: string) {
  await work(page).getByPlaceholder("金額(円)").fill(value);
  await work(page).getByRole("button", { name: "確認する" }).click();
  await done(page);
}

test("減価償却とは何か: 「お金は動かない」がふりかえりより前のステップに出る", async ({ page }) => {
  await page.goto("/units/depreciation/what-is-depreciation");
  const later = page.getByRole("button", { name: "今はしない" });
  if (await later.isVisible().catch(() => false)) await later.click();

  // ステップ1〜8で読むガイド本文と採点の文を集める
  let before = "";
  const grab = async () => {
    before += (await guide(page).innerText()) + (await page.getByRole("status").allInnerTexts()).join("");
  };

  await grab();
  await next(page).click();
  for (const [el, change] of Object.entries({ 資産: "decrease", 負債: "none", 純資産: "decrease", 収益: "none", 費用: "increase" }))
    await work(page).getByLabel(`${el}の予想`, { exact: true }).selectOption(change);
  await work(page).getByRole("button", { name: "予想して記帳する" }).click();
  await done(page);
  await grab();
  await next(page).click();
  await calc(page, "-260000");
  await grab();
  await next(page).click();
  await grab();
  await next(page).click();

  // ステップ5: 貸方を現金にした誤答には、これまでどおり誤解の説明が付く
  await expect(page.getByText("ステップ5 / 9")).toBeVisible();
  await post(page, ["減価償却費", "100000"], ["現金", "100000"]);
  await expect(page.getByText("もう一歩", { exact: true })).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: "減価償却ではお金は動きません" })).toBeVisible();
  await post(page, ["減価償却費", "100000"], ["備品減価償却累計額", "100000"]);
  await done(page);
  await expect(page.getByRole("status").filter({ hasText: "現金の1,040,000は変わっていません" })).toBeVisible();
  await grab();
  await next(page).click();

  const board = page.getByRole("group", { name: "仕分けボード" });
  for (const [item, box] of Object.entries({ 備品減価償却累計額: "資産", 減価償却費: "費用", 備品: "資産", 借入金: "負債" })) {
    await board.getByRole("button", { name: item, exact: true }).click();
    await board.getByRole("button", { name: `${box} ← ここに入れる`, exact: true }).click();
  }
  await work(page).getByRole("button", { name: "確認する" }).click();
  await done(page);
  await grab();
  await next(page).click();
  await calc(page, "500000");
  await grab();
  await next(page).click();
  await post(page, ["減価償却費", "100000"], ["備品減価償却累計額", "100000"]);
  await done(page);
  await grab();
  await next(page).click();

  await expect(page.getByText("ステップ9 / 9")).toBeVisible();
  await expect(guide(page)).toContainText("減価償却ではお金は動かない");
  // ふりかえりより前に、現金が動かないことを読んでいる
  expect(before).toMatch(/お金は動か|現金.*(変わ|動か)/);
});
