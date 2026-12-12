import { expect, test } from "@playwright/test";

// Issue #883: 用語ボタンはatomic inlineなので、直後の「」。」だけが次の行頭に回っていた
test("用語ボタンの直後の閉じ括弧が行頭に来ない", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/units/receivables-and-payables/loans");
  const guide = page.getByRole("region", { name: "ガイド" });
  await guide.waitFor();
  const banner = page.getByRole("note").filter({ hasText: "初めてですか" });
  if (await banner.count()) await banner.getByRole("button", { name: "今はしない" }).click();
  await page.getByRole("button", { name: "次へ →" }).first().click();
  await expect(page.getByText("ステップ2 / 9").first()).toBeVisible();
  const wrapped = await page.evaluate(() => {
    const btn = [...document.querySelectorAll("[aria-label=ガイド] button.term")].find((b) => b.textContent === "貸付金")!;
    const r = document.createRange();
    r.setStart(btn.nextSibling!, 0);
    r.setEnd(btn.nextSibling!, 1);
    return r.getClientRects()[0].top > btn.getBoundingClientRect().top + 5;
  });
  expect(wrapped).toBe(false);
});
