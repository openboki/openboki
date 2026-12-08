import { expect, test, type Page } from "@playwright/test";

// 「貸したお金、借りたお金」で、ステップ2の右を借入金にした誤答と、ステップ3の予想で資産を「減る」にした誤答に
// 誤解が付かず、汎用文だけが出た(Issue #650)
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

test("貸し付けの右を借入金にすると取り違えの誤解、利息の予想で資産を減るにすると貸付金の戻りの誤解が付く", async ({ page }) => {
  await page.goto("/units/receivables-and-payables/loans");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const next = page.getByRole("button", { name: "次へ →" });
  const status = page.getByRole("status").filter({ hasText: "もう一歩" });
  const done = page.getByRole("status").filter({ hasText: "できました" });

  // ステップ2: 右を借入金にすると「貸付金と借入金の取り違え」
  await next.click();
  await post(page, ["貸付金", "100000"], ["借入金", "100000"]);
  await expect(status).toContainText("よくある思い込み");
  await expect(status).toContainText("貸付金と借入金の取り違え");

  await post(page, ["貸付金", "100000"], ["普通預金", "100000"]);
  await expect(done).toBeVisible();
  await next.click();

  // ステップ3: 資産を「減る」にすると、貸付金が減らないことと資産が増えることを説明する
  await predict(page, { 資産: "減る", 負債: "変わらない", 純資産: "増える", 収益: "増える", 費用: "変わらない" });
  await expect(status).toContainText("よくある思い込み");
  await expect(status).toContainText("利息も貸したお金の戻り");
  await expect(status).toContainText("資産は増えます");
});

test("利息の予想で資産を減る・純資産を変わらないにしても、資産の誤りに触れる", async ({ page }) => {
  await page.goto("/units/receivables-and-payables/loans");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const next = page.getByRole("button", { name: "次へ →" });
  const status = page.getByRole("status").filter({ hasText: "もう一歩" });

  await next.click();
  await post(page, ["貸付金", "100000"], ["普通預金", "100000"]);
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  await next.click();

  await predict(page, { 資産: "減る", 負債: "変わらない", 純資産: "変わらない", 収益: "増える", 費用: "変わらない" });
  await expect(status).toContainText("利息も貸したお金の戻り");
  await expect(status).toContainText("貸付金は減りません");
  await expect(status).toContainText("純資産も増えます");
});
