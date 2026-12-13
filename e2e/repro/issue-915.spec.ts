import { expect, test, type Page } from "@playwright/test";

// Issue #915: 現金過不足の記帳で数えた残高297,000・帳簿の300,000を書く、雑損へ通信費の2,000を移すと、
// 誤解が付かず「金額をもう一度確かめましょう」だけが出た(金庫のお金が合わない ステップ2・5)
const work = (page: Page) => page.getByRole("region", { name: "ワークスペース" });
const next = (page: Page) => page.getByRole("button", { name: "次へ →" }).click();

async function post(page: Page, debit: string, credit: string, amount: number) {
  await work(page).getByLabel("借方の科目1").fill(debit);
  await work(page).getByLabel("借方の金額1").fill(String(amount));
  await work(page).getByLabel("貸方の科目1").fill(credit);
  await work(page).getByLabel("貸方の金額1").fill(String(amount));
  await work(page).getByRole("button", { name: "記帳する", exact: true }).click();
}

async function expectMisconception(page: Page, title: string) {
  const wrong = page.getByRole("status").filter({ hasText: "もう一歩" });
  await expect(wrong).toBeVisible();
  await expect(wrong).toContainText(`よくある思い込み: ${title}`);
  await expect(wrong).not.toContainText("金額をもう一度確かめましょう");
}

test("ステップ2の残高・ステップ5の通信費の額に取り違えの説明が付く", async ({ page }) => {
  await page.goto("/units/cash-and-deposits/cash-over-and-short");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  await next(page);
  const status = page.getByRole("status");
  for (const amount of [297000, 300000]) {
    await post(page, "現金過不足", "現金", amount);
    await expectMisconception(page, "差額ではなく残高を書く");
  }
  await post(page, "現金過不足", "現金", 3000);
  await expect(status.getByText("できました")).toBeVisible();
  await next(page);
  await work(page).getByLabel("費用の予想", { exact: true }).selectOption({ label: "増える" });
  await work(page).getByLabel("純資産の予想", { exact: true }).selectOption({ label: "減る" });
  await work(page).getByRole("button", { name: "予想して記帳する" }).click();
  await next(page);
  await work(page).getByPlaceholder("金額(円)").fill("1000");
  await work(page).getByRole("button", { name: "確認する" }).click();
  await next(page);
  await post(page, "雑損", "現金過不足", 2000);
  await expectMisconception(page, "移し済みの分も雑損にする");
});
