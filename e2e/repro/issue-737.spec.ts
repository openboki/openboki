import { expect, test, type Page } from "@playwright/test";

// 「貸したお金、借りたお金」で、ステップ6の返済の受け取りを「借入金 / 貸付金」と書く誤答と、
// ステップ8の仕分けで支払利息を負債・資産の箱に入れる誤答に、説明は出るが誤解が付かなかった(Issue #737)
async function post(page: Page, debit: [string, string], credit: [string, string]) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  await work.getByLabel("借方の科目1").fill(debit[0]);
  await work.getByLabel("借方の金額1").fill(debit[1]);
  await work.getByLabel("貸方の科目1").fill(credit[0]);
  await work.getByLabel("貸方の金額1").fill(credit[1]);
  await work.getByRole("button", { name: "記帳する" }).click();
}

async function predict(page: Page, picks: Record<string, string>) {
  for (const [name, label] of Object.entries(picks)) await page.getByLabel(`${name}の予想`, { exact: true }).selectOption({ label });
  await page.getByRole("button", { name: "予想して記帳する" }).click();
}

// 採点後の間違いのチップは読み上げ名に「(間違い)」が付くので、チップは科目IDで探す
function chip(page: Page, id: string) {
  return page.getByRole("group", { name: "仕分けボード" }).locator(`[data-chip=${id}]`);
}

// 選んであるチップを箱に入れる
async function drop(page: Page, id: string, box: string) {
  const board = page.getByRole("group", { name: "仕分けボード" });
  await expect(chip(page, id)).toHaveAttribute("aria-pressed", "true");
  await board.getByRole("button", { name: `${box} ← ここに入れる`, exact: true }).click();
  await expect(board.getByRole("status")).toContainText(`を${box}に入れました`);
}

async function place(page: Page, id: string, box: string) {
  await chip(page, id).click();
  await drop(page, id, box);
}

// 箱に入れたチップを押すと候補欄に戻って選ばれた状態になるので、そのまま別の箱に入れる
async function move(page: Page, id: string, box: string) {
  await chip(page, id).click();
  await expect(page.getByRole("group", { name: "仕分けボード" }).getByRole("status")).toContainText("を候補に戻しました");
  await drop(page, id, box);
}

test("返済の受け取りを借入金 / 貸付金と書く、支払利息を負債・資産に分けると誤解が付く", async ({ page }) => {
  await page.goto("/units/receivables-and-payables/loans");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const next = page.getByRole("button", { name: "次へ →" });
  const wrong = page.getByRole("status").filter({ hasText: "もう一歩" });
  const done = page.getByRole("status").filter({ hasText: "できました" });
  const work = page.getByRole("region", { name: "ワークスペース" });

  await next.click();
  await post(page, ["貸付金", "100000"], ["普通預金", "100000"]);
  await expect(done).toBeVisible();
  await next.click();
  await predict(page, { 資産: "増える", 負債: "変わらない", 純資産: "増える", 収益: "増える", 費用: "変わらない" });
  await next.click();
  await post(page, ["支払利息", "3000"], ["普通預金", "3000"]);
  await expect(done).toBeVisible();
  await next.click();
  await work.getByPlaceholder("金額(円)").fill("3000");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(done).toBeVisible();
  await next.click();

  // ステップ6: 左を借入金にすると「貸付金と借入金の取り違え」
  await expect(page.getByText("ステップ6 / 9")).toBeVisible();
  await post(page, ["借入金", "100000"], ["貸付金", "100000"]);
  await expect(wrong).toContainText("よくある思い込み: 貸付金と借入金の取り違え");
  await expect(wrong).toContainText("借入金");

  await post(page, ["普通預金", "100000"], ["貸付金", "100000"]);
  await expect(done).toBeVisible();
  await next.click();
  await predict(page, { 資産: "減る", 負債: "減る", 純資産: "変わらない", 収益: "変わらない", 費用: "変わらない" });
  await next.click();

  // ステップ8: 支払利息だけを負債に入れると「費用と負債の混同」
  await expect(page.getByText("ステップ8 / 9")).toBeVisible();
  await place(page, "loans_receivable", "資産");
  await place(page, "loans_payable", "負債");
  await place(page, "interest_income", "収益");
  await place(page, "interest_expense", "負債");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(wrong).toContainText("よくある思い込み: 費用と負債の混同");

  // 支払利息だけを資産に移すと「費用と資産の混同」
  await move(page, "interest_expense", "資産");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(wrong).toContainText("よくある思い込み: 費用と資産の混同");
});
