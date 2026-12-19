import { expect, test, type Page } from "@playwright/test";

// 「貸したお金、借りたお金」のステップ8で、受取利息と支払利息を入れ替える誤答に、説明は出るが誤解が付かなかった(Issue #1011)。
// ステップ8は箱分けから元本と利息をまとめて払う記帳に変わった(Issue #911)ので、同じ取り違えを記帳で確かめる。
// 同じIssueの「貸付金を費用の箱に入れる」は、箱分けと一緒に無くなった
async function post(page: Page, debit: [string, string][], credit: [string, string]) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  for (let i = 0; i < debit.length; i++) {
    if (i > 0 && (await work.getByLabel(`借方の科目${i + 1}`).count()) === 0) await work.getByRole("button", { name: "行を追加" }).first().click();
    await work.getByLabel(`借方の科目${i + 1}`).fill(debit[i][0]);
    await work.getByLabel(`借方の金額${i + 1}`).fill(debit[i][1]);
  }
  await work.getByLabel("貸方の科目1").fill(credit[0]);
  await work.getByLabel("貸方の金額1").fill(credit[1]);
  await page.keyboard.press("Escape");
  await work.getByRole("button", { name: "記帳する", exact: true }).click();
}

async function predict(page: Page, picks: Record<string, string>) {
  for (const [name, label] of Object.entries(picks)) await page.getByLabel(`${name}の予想`, { exact: true }).selectOption({ label });
  await page.getByRole("button", { name: "予想して記帳する" }).click();
}

test("元本と利息をまとめて払う記帳で、利息を受取利息と書くと取り違えの誤解が付く", async ({ page }) => {
  await page.goto("/units/receivables-and-payables/loans");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const next = page.getByRole("button", { name: "次へ →" });
  const wrong = page.getByRole("status").filter({ hasText: "もう一歩" });
  const done = page.getByRole("status").filter({ hasText: "できました" });
  const work = page.getByRole("region", { name: "ワークスペース" });

  await next.click();
  await post(page, [["貸付金", "100000"]], ["普通預金", "100000"]);
  await expect(done).toBeVisible();
  await next.click();
  await predict(page, { 資産: "増える", 負債: "変わらない", 純資産: "増える", 収益: "増える", 費用: "変わらない" });
  await next.click();
  await post(page, [["支払利息", "3000"]], ["普通預金", "3000"]);
  await expect(done).toBeVisible();
  await next.click();
  await work.getByPlaceholder("金額(円)").fill("1500");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(done).toBeVisible();
  await next.click();
  await post(page, [["普通預金", "100000"]], ["貸付金", "100000"]);
  await expect(done).toBeVisible();
  await next.click();
  await predict(page, { 資産: "減る", 負債: "減る", 純資産: "変わらない", 収益: "変わらない", 費用: "変わらない" });
  await next.click();

  // ステップ8: 利息の行を受取利息にすると「受取利息と支払利息の取り違え」
  await expect(page.getByText("ステップ8 / 9")).toBeVisible();
  await post(page, [["借入金", "100000"], ["受取利息", "1000"]], ["普通預金", "101000"]);
  await expect(wrong).toContainText("よくある思い込み: 受取利息と支払利息の取り違え");
});
