import { devices, expect, test } from "@playwright/test";

// Issue #657: 中身の短いタブでは下部バーが画面の下端に付かず、タブを替えると「次へ →」の位置が飛んだ

const { defaultBrowserType: _ignored, ...iphone } = devices["iPhone 13"];
test.use({ ...iphone });

test("スマホでタブを替えても、下部バーは画面の下端に付いたまま動かない", async ({ page }) => {
  await page.goto("/units/depreciation/straight-line");
  await expect(page.getByText("ステップ1 /").first()).toBeVisible({ timeout: 15000 });
  const notNow = page.getByRole("button", { name: "今はしない" });
  if (await notNow.isVisible().catch(() => false)) await notNow.click();
  const next = page.getByRole("button", { name: "次へ →" });
  const barBottom = () =>
    next.evaluate((e) => {
      let x: HTMLElement | null = e as HTMLElement;
      while (x && getComputedStyle(x).position !== "sticky") x = x.parentElement;
      return Math.round(x!.getBoundingClientRect().bottom);
    });
  const vh = page.viewportSize()!.height;
  for (const tab of ["結果", "ワークスペース", "ガイド"]) {
    await page.getByRole("tab", { name: tab }).click();
    await page.waitForTimeout(300);
    expect(Math.abs((await barBottom()) - vh), `${tab}タブ`).toBeLessThanOrEqual(2);
  }
});
