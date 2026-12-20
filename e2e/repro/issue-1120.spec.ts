import { expect, test } from "@playwright/test";

// 仕訳帳・総勘定元帳のタブパネルにTabでフォーカスしても、枠が出なかった
for (const tab of ["仕訳帳(記帳済み)", "総勘定元帳(T勘定)"]) {
  test(`会計IDE: ${tab}のタブパネルにフォーカスすると枠が出る`, async ({ page }) => {
    await page.goto("/units/bookkeeping-basics/five-elements");
    await page.getByRole("button", { name: "今はしない" }).click({ timeout: 8000 }).catch(() => {});
    await page.getByRole("tab", { name: tab }).click();
    await page.getByRole("tab", { name: tab }).focus();
    await page.keyboard.press("Tab");
    const focused = await page.evaluate(() => {
      const e = document.activeElement as HTMLElement;
      const cs = getComputedStyle(e);
      return {
        role: e.getAttribute("role"),
        outline: cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0,
        shadow: cs.boxShadow !== "none",
      };
    });
    expect(focused.role).toBe("tabpanel");
    expect(focused.outline || focused.shadow).toBe(true);
  });
}
