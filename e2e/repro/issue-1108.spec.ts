import { expect, test } from "@playwright/test";

// Issue #1108: 『スンマ』の簿記論は財産目録(第2〜3章)から始まり、3帳簿は第5章から。
// ステップ2の本文が「最初に書くのは帳簿を3冊に分けること」と言い切らず、持ち物と貸し借りの書き出しから始まる順で書く
test("ヴェネツィア式とパチョーリ: 『スンマ』が最初に書くのは3帳簿だと言わない", async ({ page }) => {
  await page.goto("/units/birth-of-double-entry/venetian-method-and-pacioli");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  await page.getByRole("button", { name: "次へ →" }).first().click();
  await expect(page.getByText("ステップ2 / 10")).toBeVisible();
  const guide = page.getByRole("region", { name: "ガイド" });
  await expect(guide).toContainText("3つの帳簿");
  await expect(guide).not.toContainText("『スンマ』が最初に書くのは、帳簿を3冊に分けることです");
  await expect(guide).toContainText("持ち物と貸し借り");
});
