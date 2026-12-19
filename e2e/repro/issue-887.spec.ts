import { expect, test, type Page } from "@playwright/test";

// Issue #887: 定額法の月割りの課題(ステップ5・7)は、どちらも本文が「6か月」と月数を先に渡していて、
// 学習者が買った日から決算日までの月数を数える場面が無かった。
// 本文は取得日と決算日だけを示し、数え方(両端を入れる)はヒントに置く。数え違いには数え方の説明を返す

async function post(page: Page, d: [string, number], c: [string, number]) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  await work.getByLabel("借方の科目1").fill(d[0]);
  await work.getByLabel("借方の金額1").fill(String(d[1]));
  await work.getByLabel("貸方の科目1").fill(c[0]);
  await work.getByLabel("貸方の金額1").fill(String(c[1]));
  await work.getByRole("button", { name: "記帳する" }).click();
}
async function slide(page: Page, name: string, target: number) {
  const s = page.getByRole("slider", { name });
  await s.focus();
  for (let i = 0; i < 20 && Number(await s.inputValue()) !== target; i++)
    await page.keyboard.press(Number(await s.inputValue()) < target ? "ArrowRight" : "ArrowLeft");
}
const nextStep = (page: Page) => page.getByRole("button", { name: "次へ →" }).click();

test("定額法の月割りの課題は本文が月数を渡さず、数え違いには両端を入れる数え方を返す", async ({ page }) => {
  const guide = page.getByRole("region", { name: "ガイド" });
  const work = page.getByRole("region", { name: "ワークスペース" });
  const status = page.getByRole("status");
  await page.goto("/units/depreciation/straight-line");
  await nextStep(page);
  await post(page, ["車両運搬具", 1200000], ["現金", 1200000]);
  await expect(status.filter({ hasText: "できました" })).toBeVisible();
  await nextStep(page);
  await slide(page, "耐用年数", 6);
  await nextStep(page);
  await page.getByRole("slider", { name: "残存価額" }).focus();
  for (let i = 0; i < 6; i++) await page.keyboard.press("ArrowRight");
  await nextStep(page);

  // ステップ5: 本文は取得日と決算日だけを示し、月数は学習者が数える
  await expect(guide.getByRole("heading", { name: "使った月の分だけ" })).toBeVisible();
  await expect(guide).toContainText("10月1日");
  await expect(guide).toContainText("3月31日");
  await expect(guide).not.toContainText("6か月");
  await guide.getByRole("button", { name: "ヒントを見る" }).click();
  await expect(guide).toContainText("両端を入れて");
  await expect(guide).not.toContainText("6か月");
  // 5か月で数え違えると、数え方の説明が出る
  const amount = work.getByRole("textbox").first();
  await amount.fill("83333");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(status.filter({ hasText: "5か月分で計算しています" })).toBeVisible();
  await expect(status.filter({ hasText: "両端を入れて数える" })).toBeVisible();
  await amount.fill("100000");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(status.filter({ hasText: "できました" })).toBeVisible();
  await nextStep(page);

  for (const [k, v] of [["資産", "減る"], ["負債", "変わらない"], ["純資産", "減る"], ["収益", "変わらない"], ["費用", "増える"]])
    await work.getByRole("combobox", { name: `${k}の予想`, exact: true }).selectOption({ label: v });
  await work.getByRole("button", { name: "予想して記帳する" }).click();
  await expect(status.filter({ hasText: "できました" })).toBeVisible();
  await nextStep(page);

  // ステップ7: マシンも取得日だけを示し、月数は本文にもT勘定の見出しにも書かない
  await expect(guide.getByRole("heading", { name: "マシンの分も記帳する" })).toBeVisible();
  await expect(guide).toContainText("10月1日");
  await expect(guide).not.toContainText("6か月");
  await guide.getByRole("button", { name: "ヒントを見る" }).click();
  await expect(guide).toContainText("両端を入れて");
  await expect(guide).not.toContainText("6か月");
  // 5か月で数え違えると、数え方の説明が出る
  await post(page, ["減価償却費", 41666], ["備品減価償却累計額", 41666]);
  await expect(status.filter({ hasText: "5か月分で計算しています" })).toBeVisible();
  await post(page, ["減価償却費", 50000], ["備品減価償却累計額", 50000]);
  await expect(status.filter({ hasText: "できました" })).toBeVisible();
});
