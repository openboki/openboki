import { test, expect } from "@playwright/test";

test("科目の候補で現金過不足を資産の見出しの下に出さず、仮勘定の見出しに出す", async ({ page }) => {
  await page.goto("/units/cash-and-deposits/cash-over-and-short");
  const later = page.getByRole("button", { name: "今はしない" });
  if (await later.count()) await later.first().click();
  await page.getByRole("button", { name: "次へ →" }).click();
  await page.getByLabel("借方の科目1").click();
  const listbox = page.getByRole("listbox", { name: "科目の候補" });
  await expect(listbox.getByRole("group", { name: /資産/ }).getByRole("option", { name: /^現金過不足/ })).toHaveCount(0);
  await expect(listbox.getByRole("group", { name: "仮勘定" }).getByRole("option", { name: /^現金過不足/ })).toHaveCount(1);
});
