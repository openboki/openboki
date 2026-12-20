import { expect, test } from "@playwright/test";

// 「金庫のお金が合わない」ステップ2(数えた段階)で貸方を雑益にすると、誤解「足りない分を雑益にする」の
// 説明が決算の振り替え(「右に書いて消し、左に雑損を書く」)を案内し、ステップ2の正解(現金過不足 / 現金)と
// 食い違っていた(Issue #1079)
test("金庫のお金が合わない ステップ2: 雑益の誤答に付く誤解の説明が、数えた段階の書き方と食い違わない", async ({ page }) => {
  await page.goto("/units/cash-and-deposits/cash-over-and-short");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 15000 }).catch(() => {});
  await page.getByRole("button", { name: "次へ →" }).click();
  await expect(page.getByText("ステップ2 / 9")).toBeVisible();
  const work = page.getByRole("region", { name: "ワークスペース" });
  await work.getByLabel("借方の科目1").fill("現金過不足");
  await work.getByLabel("借方の金額1").fill("3000");
  await work.getByLabel("貸方の科目1").fill("雑益");
  await work.getByLabel("貸方の金額1").fill("3000");
  await page.keyboard.press("Escape");
  await work.getByRole("button", { name: "記帳する" }).click();
  const wrong = page.getByRole("status").filter({ hasText: "もう一歩" });
  await expect(wrong).toBeVisible();
  await expect(wrong).toContainText("足りない分を雑益にする");
  // 数えた段階ではまだ現金過不足に預けていないので、「左に雑損を書く」と案内しない
  await expect(wrong).not.toContainText("左に雑損を書く");
  await expect(wrong).not.toContainText("決算まで原因が分からなかった");
  // 場面によらない説明: 不足は損の側で、数えた時点では現金過不足に預ける
  await expect(wrong).toContainText("現金過不足の左に預け");
});
