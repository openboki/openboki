import { expect, test } from "@playwright/test";

// ツアーのカードは「使い方」や「?」と同じくEscで閉じ、「スキップ」と同じ扱いにする(Issue #1042)
test("1 / 12でカードにフォーカスしたままEscを押すとツアーが閉じる", async ({ page }) => {
  await page.goto("/units/tutorial/first-entry?tour=1");
  const tour = page.getByRole("dialog", { name: "チュートリアル" });
  await expect(tour).toContainText("1 / 12");
  await expect(tour.locator("[data-tour-card]")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(tour).toBeHidden();
});

test("2 / 12で「次へ」にフォーカスしてEscを押すとツアーが閉じ、再読み込みしても出ない", async ({ page }) => {
  await page.goto("/units/tutorial/first-entry?tour=1");
  const tour = page.getByRole("dialog", { name: "チュートリアル" });
  await tour.getByRole("button", { name: "はじめる" }).click();
  await expect(tour).toContainText("2 / 12");
  await tour.getByRole("button", { name: "次へ" }).focus();
  await page.keyboard.press("Escape");
  await expect(tour).toBeHidden();

  await page.goto("/units/tutorial/first-entry");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(tour).toHaveCount(0);
});
