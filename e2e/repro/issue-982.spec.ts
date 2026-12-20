import { expect, test, type Page } from "@playwright/test";

// Issue #982: ステップ4の答え1,000をステップ3の正解文が先に言い、本文も結果の表を読むよう指示していたので、写すだけで解けていた
const URL = "/units/cash-and-deposits/cash-over-and-short";

async function entry(page: Page, debit: string, credit: string, amount: number) {
  const w = page.getByRole("region", { name: "ワークスペース" });
  await w.getByLabel("借方の科目1").fill(debit);
  await w.getByLabel("借方の金額1").fill(String(amount));
  await w.getByLabel("貸方の科目1").fill(credit);
  await w.getByLabel("貸方の金額1").fill(String(amount));
  await w.getByRole("button", { name: "記帳する" }).click();
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
}

async function toStep3Done(page: Page) {
  const w = page.getByRole("region", { name: "ワークスペース" });
  await page.goto(URL);
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  await page.getByRole("button", { name: "次へ →" }).click();
  await entry(page, "現金過不足", "現金", 3000);
  await page.getByRole("button", { name: "次へ →" }).click();
  await w.getByRole("combobox", { name: "純資産の予想" }).selectOption({ label: "減る" });
  await w.getByRole("combobox", { name: "費用の予想" }).selectOption({ label: "増える" });
  await w.getByRole("button", { name: "予想して記帳する" }).click();
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
}

test("ステップ3の正解文は残高1,000を言わず、ステップ4は雑損に振り替える金額を問う", async ({ page }) => {
  await toStep3Done(page);
  const success = page.getByRole("status").filter({ hasText: "できました" });
  await expect(success).not.toContainText("1,000");

  await page.getByRole("button", { name: "次へ →" }).click();
  const guide = page.getByRole("region", { name: "ガイド" });
  await expect(guide).toContainText("雑損に振り替える金額はいくらですか(円)");
  await expect(guide).not.toContainText("結果の貸借対照表で確かめてみましょう");

  // 誤答(移した分)は誤解付きで返り、正答1,000で進める
  const w = page.getByRole("region", { name: "ワークスペース" });
  await w.getByPlaceholder(/金額/).first().fill("2000");
  await w.getByRole("button", { name: "確認する" }).click();
  const wrong = page.getByRole("status").filter({ hasText: "もう一歩" });
  await expect(wrong).toContainText("通信費");
  await expect(page.getByText("よくある思い込み")).toBeVisible();
  await w.getByPlaceholder(/金額/).first().fill("1000");
  await w.getByRole("button", { name: "確認する" }).click();
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();

  // ステップ5の問題文は金額を伏せる
  await page.getByRole("button", { name: "次へ →" }).click();
  await expect(page.getByText("ステップ5 / 9")).toBeVisible();
  await expect(guide).toContainText("雑損に振り替えた");
  await expect(guide).not.toContainText("1,000");
});
