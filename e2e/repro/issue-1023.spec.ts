import { expect, type Page, test } from "@playwright/test";

// Issue #1023: view: ledgerの単元では、試算と元帳の科目名を全部Tabで通ってから「次へ →」に届いていた
async function dismissBanner(page: Page) {
  const later = page.getByRole("button", { name: "今はしない" });
  if (await later.isVisible()) await later.click();
}

async function tabsFromGuideToNext(page: Page, url: string) {
  await page.goto(url);
  await dismissBanner(page);
  await page.getByRole("region", { name: "ガイド" }).evaluate((guide) => {
    const stops = guide.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
    (stops[stops.length - 1] ?? (guide as HTMLElement)).focus();
  });
  let presses = 0;
  for (; presses < 40; presses++) {
    const name = await page.evaluate(() => document.activeElement?.textContent?.trim() ?? "");
    if (name.startsWith("次へ")) break;
    await page.keyboard.press("Tab");
  }
  return presses;
}

test("試算と元帳の単元でも、ガイドの最後から「次へ →」までTab 6回以内で届く", async ({ page }) => {
  expect(await tabsFromGuideToNext(page, "/units/birth-of-double-entry/venture-profit-and-double-entry")).toBeLessThanOrEqual(6);
  expect(await tabsFromGuideToNext(page, "/units/birth-of-double-entry/venetian-method-and-pacioli")).toBeLessThanOrEqual(6);
});

test("試算と元帳の科目名は矢印キーで移れる", async ({ page }) => {
  await page.goto("/units/birth-of-double-entry/venture-profit-and-double-entry");
  await dismissBanner(page);
  const terms = page.getByRole("region", { name: "結果" }).locator("button.term");
  await terms.first().focus();
  await page.keyboard.press("ArrowDown");
  await expect(terms.nth(1)).toBeFocused();
  await page.keyboard.press("End");
  await expect(terms.last()).toBeFocused();
  // 停止は最後にフォーカスした科目名の1つだけ
  await expect(terms.and(page.locator('[tabindex="0"]'))).toHaveCount(1);
  await page.keyboard.press("Home");
  await expect(terms.first()).toBeFocused();
});
