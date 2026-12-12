import { expect, test, type Page } from "@playwright/test";

async function post(page: Page, debit: [string, string], credit: [string, string]) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  await work.getByLabel("借方の科目1").fill(debit[0]);
  await work.getByLabel("借方の金額1").fill(debit[1]);
  await work.getByLabel("貸方の科目1").fill(credit[0]);
  await work.getByLabel("貸方の金額1").fill(credit[1]);
  await work.getByRole("button", { name: "記帳する" }).click();
}

async function calc(page: Page, value: string) {
  await page.getByRole("region", { name: "ワークスペース" }).getByPlaceholder(/金額/).fill(value);
  await page.getByRole("button", { name: "確認する" }).click();
}

// Issue #710: 貸倒引当金は資産のマイナスで右で増える。貸借逆に書いた学習者は「資産だから左」と扱っているので、
// 「借方は常に増加」(見方: 資産は借方で増える)ではなく「貸倒引当金と資産が同じ向きに動く」を当てる
test("貸倒引当金の記帳を貸借逆にすると、評価勘定の向きの誤解が付き「借方は常に増加」は付かない", async ({ page }) => {
  await page.goto("/units/bad-debts/allowance-for-doubtful-accounts");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const next = page.getByRole("button", { name: "次へ →" });
  const done = page.getByRole("status").filter({ hasText: "できました" });
  await next.click();
  await calc(page, "4000");
  await expect(done).toBeVisible();
  await next.click();
  for (const [name, label] of Object.entries({ 資産: "減る", 負債: "変わらない", 純資産: "減る", 収益: "変わらない", 費用: "増える" }))
    await page.getByLabel(`${name}の予想`, { exact: true }).selectOption({ label });
  await page.getByRole("button", { name: "予想して記帳する" }).click();
  await next.click();
  await calc(page, "196000");
  await expect(done).toBeVisible();
  await next.click();
  await next.click();
  await calc(page, "2000");
  await expect(done).toBeVisible();
  await next.click();

  await post(page, ["貸倒引当金", "2000"], ["貸倒引当金繰入", "2000"]);
  const status = page.getByRole("status").filter({ hasText: "もう一歩" });
  await expect(status).toContainText("右で増えます");
  await expect(status).toContainText("貸倒引当金と資産が同じ向きに動く");
  await expect(status).not.toContainText("借方は常に増加");
});
