import { expect, test } from "@playwright/test";

// Issue #641: 概念マップで未収入金・未払金が売掛金・買掛金とつながらず、資産・負債だけが出た
test("未収入金・未払金の説明に、対比する売掛金・買掛金が出る", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/map");
  const nav = page.getByRole("navigation", { name: "概念の一覧" });
  await nav.getByRole("button", { name: "未収入金・未払金", exact: true }).click();
  const article = page.getByRole("article", { name: "概念の説明" });
  await expect(article).toContainText("未収入金・未払金");
  await expect(article.getByText("売掛金", { exact: true })).toBeVisible();
  await expect(article.getByText("買掛金", { exact: true })).toBeVisible();
});

test("前払金・前受金の説明に、振り替え先の仕入れが出る", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/map");
  const nav = page.getByRole("navigation", { name: "概念の一覧" });
  await nav.getByRole("button", { name: "前払金・前受金", exact: true }).click();
  const article = page.getByRole("article", { name: "概念の説明" });
  await expect(article).toContainText("前払金・前受金");
  await expect(article.getByText("仕入れ", { exact: true })).toBeVisible();
});

test("売掛金の側からも未収入金・未払金に辿れる", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/map");
  const nav = page.getByRole("navigation", { name: "概念の一覧" });
  await nav.getByRole("button", { name: "売掛金", exact: true }).click();
  const article = page.getByRole("article", { name: "概念の説明" });
  await expect(article.getByText("未収入金・未払金", { exact: true })).toBeVisible();
});
