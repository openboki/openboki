import { expect, test, type Page } from "@playwright/test";

// 「金庫のお金が合わない」ステップ2で、現金が足りないのに貸方を雑益にすると、
// 誤解「足りない分を雑益にする」が付かず汎用文だけが出ていた
type Line = [string, string];

async function post(page: Page, debit: Line, credit: Line) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  await work.getByLabel("借方の科目1").fill(debit[0]);
  await work.getByLabel("借方の金額1").fill(debit[1]);
  await work.getByLabel("貸方の科目1").fill(credit[0]);
  await work.getByLabel("貸方の金額1").fill(credit[1]);
  await page.keyboard.press("Escape");
  await work.getByRole("button", { name: "記帳する" }).click();
}

test("金庫のお金が合わない ステップ2: 不足を数えた段階で貸方を雑益にすると誤解「足りない分を雑益にする」が付く", async ({ page }) => {
  await page.goto("/units/cash-and-deposits/cash-over-and-short");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 15000 }).catch(() => {});
  await page.getByRole("button", { name: "次へ →" }).click();
  await expect(page.getByText("ステップ2 / 8")).toBeVisible();
  const wrong = page.getByRole("status").filter({ hasText: "もう一歩" });

  await post(page, ["現金", "3000"], ["雑益", "3000"]);
  await expect(wrong).toContainText("よくある思い込み: 足りない分を雑益にする");
  await expect(wrong).toContainText("雑益");

  await post(page, ["現金過不足", "3000"], ["雑益", "3000"]);
  await expect(wrong).toContainText("よくある思い込み: 足りない分を雑益にする");
});
