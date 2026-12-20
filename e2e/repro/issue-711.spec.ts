import { expect, test, type Page } from "@playwright/test";

async function calc(page: Page, value: string) {
  await page.getByRole("region", { name: "ワークスペース" }).getByPlaceholder(/金額/).fill(value);
  await page.getByRole("button", { name: "確認する" }).click();
}

async function predict(page: Page, picks: Record<string, string>) {
  for (const [name, label] of Object.entries(picks)) await page.getByLabel(`${name}の予想`, { exact: true }).selectOption({ label });
  await page.getByRole("button", { name: "予想して記帳する" }).click();
}

// 戻入の予想で費用「減る」を選ぶと「今年の費用を減らすのではありません」と言い切っていた(貸倒れを見積もる ステップ9)。
// 戻入額を費用から差し引いて表示する扱いもあるので、「帳簿では収益の科目で記録する」に寄せた説明に固定する。
// Issue #1067でステップ9は記帳の課題になったので、同じ見方を「貸倒引当金 / 貸倒引当金繰入」の仕訳で確かめる
test("戻入を繰入の減少として記帳しても、費用を減らす見方を誤りと言い切らない", async ({ page }) => {
  await page.goto("/units/bad-debts/allowance-for-doubtful-accounts");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const next = page.getByRole("button", { name: "次へ →" });
  const work = page.getByRole("region", { name: "ワークスペース" });
  await next.click();
  await calc(page, "4000");
  await next.click();
  await predict(page, { 資産: "減る", 負債: "変わらない", 純資産: "減る", 収益: "変わらない", 費用: "増える" });
  await next.click();
  await calc(page, "196000");
  await next.click();
  await next.click();
  await calc(page, "2000");
  await next.click();
  await work.getByLabel("借方の科目1").fill("貸倒引当金繰入");
  await work.getByLabel("借方の金額1").fill("2000");
  await work.getByLabel("貸方の科目1").fill("貸倒引当金");
  await work.getByLabel("貸方の金額1").fill("2000");
  await work.getByRole("button", { name: "記帳する" }).click();
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  await next.click();
  await next.click();

  await work.getByLabel("借方の科目1").fill("貸倒引当金");
  await work.getByLabel("借方の金額1").fill("3000");
  await work.getByLabel("貸方の科目1").fill("貸倒引当金繰入");
  await work.getByLabel("貸方の金額1").fill("3000");
  await work.getByRole("button", { name: "記帳する" }).click();
  const status = page.getByRole("status").filter({ hasText: "もう一歩" });
  await expect(status).toBeVisible();
  await expect(status).toContainText("よくある思い込み: 戻すときは費用を減らす");
  await expect(status).toContainText("帳簿では貸倒引当金繰入を減らさず、貸倒引当金戻入という収益の科目で記録");
  await expect(status).not.toContainText("今年の費用を減らすのではありません");
  await expect(status).not.toContainText("今年の費用を減らすのではなく");
});
