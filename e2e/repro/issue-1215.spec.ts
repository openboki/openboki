import { expect, test } from "@playwright/test";

// Issue #1215: 用語「雑損・雑益」の例が「金庫のお金が合わない」のステップ4の答え1,000とステップ5の雑損1,000を、
// 「振替」の例がステップ3の仕訳「通信費2,000 / 現金過不足2,000」をそのまま書いていて、用語集や概念マップからも読めた
test("雑損・雑益と振替の例が単元の答えを先に言わない", async ({ page }) => {
  await page.goto("/glossary");
  const z = page.locator('[id="miscellaneous_loss_gain"]');
  const t = page.locator('[id="transfer_entry"]');
  await expect(z).toBeVisible();
  await expect(z).not.toContainText("残り1,000円");
  await expect(t).not.toContainText("通信費2,000 / 現金過不足2,000");
});

test("ステップ4の「雑損」が用語リンクで、例にステップ4・5の答えが無い", async ({ page }) => {
  await page.goto("/units/cash-and-deposits/cash-over-and-short");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const guide = page.getByRole("region", { name: "ガイド" });
  const work = page.getByRole("region", { name: "ワークスペース" });
  const next = page.getByRole("button", { name: "次へ →" });

  await next.click();
  await work.getByLabel("借方の科目1").fill("現金過不足");
  await work.getByLabel("借方の科目1").press("Escape");
  await work.getByLabel("借方の金額1").fill("3000");
  await work.getByLabel("貸方の科目1").fill("現金");
  await work.getByLabel("貸方の科目1").press("Escape");
  await work.getByLabel("貸方の金額1").fill("3000");
  await work.getByRole("button", { name: "記帳する", exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  await next.click();

  // ステップ3: 振り替えの例に、この課題の仕訳が無い
  await guide.getByRole("button", { name: "振り替え", exact: true }).click();
  const transfer = page.getByRole("dialog", { name: "振替" });
  await transfer.getByRole("button", { name: "もっと見る" }).click();
  await expect(transfer).toContainText("例:");
  await expect(transfer).not.toContainText("通信費2,000");
  await expect(transfer).not.toContainText("現金過不足2,000");
  await page.keyboard.press("Escape");

  await page.getByLabel("純資産の予想").selectOption("decrease");
  await page.getByLabel("費用の予想").selectOption("increase");
  await work.getByRole("button", { name: "予想して記帳する" }).click();
  await next.click();

  // ステップ4: 「雑損」が用語リンクで、例にcalcの答え1,000が無い
  await guide.getByRole("button", { name: "雑損", exact: true }).click();
  const loss = page.getByRole("dialog", { name: "雑損・雑益" });
  await loss.getByRole("button", { name: "もっと見る" }).click();
  await expect(loss).toContainText("例:");
  await expect(loss).not.toContainText("1,000");
  await expect(loss).not.toContainText("3,000");
  await expect(loss).not.toContainText("2,000");
});
