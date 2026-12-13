import { expect, test } from "@playwright/test";

// Issue #895: 直前の2単元で「振り替え = 帳簿の中の移し替えで、お金は動かない」と習った直後に、
// 口座間でお金を動かす取引の問題文が同じ「振り替えた」だと、学習者が意味を取り違える
test("小切手で払う ステップ2の問題文が、お金の動かない「振り替え」と同じ語で口座間の移動を書かない", async ({ page }) => {
  await page.goto("/units/cash-and-deposits/checking-account");
  const guide = page.getByRole("region", { name: "ガイド" });
  const later = guide.getByRole("button", { name: "今はしない" });
  if (await later.isVisible().catch(() => false)) await later.click();
  await page.getByRole("button", { name: "次へ →" }).click();
  await expect(page.getByText(/ステップ\s*2\s*\/\s*\d+/)).toBeVisible();
  await expect(guide).toContainText("お金が普通預金から当座預金へ動いた");
  await expect(guide.getByText("普通預金から200,000円を振り替えた")).toHaveCount(0);
});
