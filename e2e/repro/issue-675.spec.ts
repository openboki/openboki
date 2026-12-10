import { expect, test } from "@playwright/test";

// 「航海の儲けと複式の発見」ステップ1で、試算に開始残高の現金300と元手390が並ぶのに、
// ガイドの本文がこの2つの額の出どころに触れていなかった(Issue #675)
test("航海の儲けと複式の発見 ステップ1は試算の現金300と元手390の出どころを本文で説明する", async ({ page }) => {
  await page.goto("/units/birth-of-double-entry/venture-profit-and-double-entry");
  const trial = page.getByRole("region", { name: "結果" }).getByRole("region", { name: "試算" });
  await expect(trial.getByRole("cell", { name: "現金", exact: true })).toBeVisible();
  await expect(trial.getByRole("cell", { name: "元手", exact: true })).toBeVisible();
  await expect(trial.getByRole("cell", { name: "300", exact: true }).first()).toBeVisible();
  await expect(trial.getByRole("cell", { name: "390", exact: true }).first()).toBeVisible();

  const guide = page.getByRole("region", { name: "ガイド" });
  await expect(guide).toContainText("現金");
  await expect(guide).toContainText("元手");
  await expect(guide).toContainText("300");
  await expect(guide).toContainText("390");
});
