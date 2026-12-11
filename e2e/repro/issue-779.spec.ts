import { expect, test } from "@playwright/test";

// 口別の勘定(mixed)は#420で要素のバッジを外したが、科目の候補では「◆ 資産」の見出しの下に出る
test("科目の候補で、口別の勘定を資産の見出しの下に出さない", async ({ page }) => {
  const next = page.getByRole("button", { name: "次へ →" });
  const work = page.getByRole("region", { name: "ワークスペース" });
  await page.goto("/units/birth-of-double-entry/venture-profit-and-double-entry");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  await next.click();
  const calc = work.locator("input").first();
  await calc.fill("30");
  await calc.press("Enter");
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  await next.click();
  await next.click();

  await work.getByLabel("貸方の科目1").fill("胡椒");
  const listbox = page.getByRole("listbox", { name: "科目の候補" });
  await expect(listbox.getByRole("option", { name: /胡椒\(アレクサンドリア航海\)/ })).toBeVisible();
  const assetGroup = listbox.getByRole("group").filter({ hasText: "資産" });
  await expect(assetGroup.getByRole("option", { name: /胡椒\(アレクサンドリア航海\)/ })).toHaveCount(0);
});
