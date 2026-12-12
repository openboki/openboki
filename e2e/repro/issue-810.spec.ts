import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

// キーボードで「テーマ」を開いたとき、選択中とフォーカス中が取り違えられないこと
test("テーマのポップオーバーで選択中とフォーカス中を見分けられる", async ({ page }) => {
  await page.goto("/glossary");
  await page.evaluate(() => {
    localStorage.setItem("theme", "ai-shu");
    localStorage.setItem("mode", "dark");
  });
  await page.reload();
  await page.getByRole("button", { name: "テーマ", exact: true }).focus();
  await page.keyboard.press("Enter");
  const themes = page.getByRole("group", { name: "テーマ" });
  await expect(themes).toBeVisible();

  // 開いた直後のフォーカスは選択中の色見本にある(別の色見本に枠が出ない)
  await expect(themes.getByRole("button", { name: "藍と朱", exact: true })).toBeFocused();
  await expect(themes.getByRole("button", { pressed: true })).toHaveAccessibleName("藍と朱");

  // 選択中の印は枠の色だけでなくチェックの印で示し、フォーカスしただけの色見本には付かない
  const mark = '[data-slot="selected-mark"]';
  await themes.getByRole("button", { name: "藍と朱", exact: true }).press("Shift+Tab");
  await expect(themes.getByRole("button", { name: "街の小さな会社", exact: true })).toBeFocused();
  await expect(themes.locator(mark)).toHaveCount(1);
  await expect(themes.getByRole("button", { name: "藍と朱", exact: true }).locator(mark)).toBeVisible();

  // 明るさ: フォーカスしただけの「ライト」には印がなく、選択中の「ダーク」にだけ付く
  const modes = page.getByRole("group", { name: "明るさ" });
  const light = modes.getByRole("button", { name: "ライト", exact: true });
  await light.focus();
  await expect(light).toBeFocused();
  await expect(light.locator(mark)).toHaveCount(0);
  await expect(modes.getByRole("button", { name: "ダーク", exact: true }).locator(mark)).toBeVisible();
  await expect(modes.locator(mark)).toHaveCount(1);
});
