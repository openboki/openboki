import { expect, test } from "@playwright/test";

// 項目を選んだまま、札の入った箱の真ん中(札の上)を押しても、選んだ項目が箱に入る(Issue #925)
test("選んだ項目は、札の入った箱の真ん中を押しても箱に入り、入っていた札は抜けない", async ({ page }) => {
  await page.goto("/units/birth-of-double-entry/memorandum-and-personal-accounts");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 8000 }).catch(() => {});
  await page.getByRole("button", { name: "次へ →" }).click();
  const ws = page.getByRole("region", { name: "ワークスペース" });
  await ws.getByPlaceholder("金額(ドゥカート)").fill("70");
  await ws.getByRole("button", { name: "確認する" }).click();
  await expect(page.getByText("できました", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "次へ →" }).click();
  await page.getByRole("button", { name: "次へ →" }).click();
  const left = ws.locator('[data-drop="left"]');
  const pool = ws.locator('[data-drop="pool"]');
  await ws.locator('[data-chip="mar9_wine"]').click();
  await ws.getByRole("button", { name: /^左\(彼がこちらに負う\)/ }).click();
  await expect(left.locator('[data-chip="mar9_wine"]')).toBeVisible();
  await ws.locator('[data-chip="mar20_pepper"]').click();
  await left.click(); // 箱の真ん中 = 入っているワインの札の上
  await expect(left.locator('[data-chip="mar20_pepper"]')).toBeVisible();
  await expect(left.locator('[data-chip="mar9_wine"]')).toBeVisible();

  // 何も選んでいないときは、箱の中の札を押すと候補へ戻って選ばれる
  await left.locator('[data-chip="mar9_wine"]').click();
  await expect(pool.locator('[data-chip="mar9_wine"]')).toHaveAttribute("aria-pressed", "true");
  await expect(left.locator('[data-chip="mar20_pepper"]')).toBeVisible();
});
