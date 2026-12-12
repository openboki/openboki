import { expect, test } from "@playwright/test";

// 用語「返品」の定義が「元の仕訳を左右逆にして取り消す」だと、同じ単元が誤解「返品は元の仕訳を丸ごと逆にする」として不正解にする書き方になる
test("用語「返品」の定義が、取り消すのは返した分だけだと読める", async ({ page }) => {
  await page.goto("/units/merchandise/returns-and-costs");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 3000 }).catch(() => {});
  const guide = page.getByRole("region", { name: "ガイド" });
  await guide.getByRole("button", { name: "返品", exact: true }).first().click();
  const dialog = page.getByRole("dialog", { name: "返品" });
  await expect(dialog).toBeVisible();
  await expect(dialog).not.toContainText("元の仕訳を左右逆にして取り消す");
  await expect(dialog).toContainText("返した分");
});
