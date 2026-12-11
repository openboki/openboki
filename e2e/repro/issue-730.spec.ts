import { expect, test } from "@playwright/test";

// 結果ペインの「会社のかたち」の説明が負債を「返すお金」と言い切り、同じ画面に並ぶ未払金・買掛金(払う義務)・
// 前受金(商品を渡す義務)と本文の説明に合わなかった(Issue #730)
test("会社のかたちの説明が負債を「返すお金」に限らない(商品以外の後払いと手付金)", async ({ page }) => {
  await page.goto("/units/receivables-and-payables/other-receivables-and-payables");
  const result = page.getByRole("region", { name: "結果" });
  await expect(result.getByText("会社のかたち")).toBeVisible();
  await expect(result.getByText(/返すお金\(負債\)/)).toHaveCount(0);
  await expect(result.getByText(/義務\(負債\)/)).toBeVisible();
});
