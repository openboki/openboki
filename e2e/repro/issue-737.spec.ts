import { expect, test, type Page } from "@playwright/test";

// 「貸したお金、借りたお金」で、ステップ6の返済の受け取りを「借入金 / 貸付金」と書く誤答に、説明は出るが誤解が付かなかった(Issue #737)。
// 同じIssueのステップ8(仕分けで支払利息を負債・資産の箱に入れる)は、ステップ8が記帳に置き換わったので無くなった(Issue #911)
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

test("返済の受け取りを借入金 / 貸付金と書くと誤解が付く", async ({ page }) => {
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
  await work.getByPlaceholder("金額(円)").fill("1500");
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
});
