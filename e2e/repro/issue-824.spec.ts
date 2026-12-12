import { expect, test } from "@playwright/test";

// ステップ2の店主の問いかけが「ジョヴァンニは、いまいくら貸しがある?」とジョヴァンニを貸し手にする文になり、
// 見出し「ジョヴァンニにいくら貸している?」と向きが逆に読める(覚え書きと人名勘定)
test("覚え書きと人名勘定 ステップ2の問いかけが、店がジョヴァンニに貸している向きで読める", async ({ page }) => {
  await page.goto("/units/birth-of-double-entry/memorandum-and-personal-accounts");
  const guide = page.getByRole("region", { name: "ガイド" });
  const later = page.getByRole("button", { name: "今はしない" });
  if (await later.isVisible().catch(() => false)) await later.click();
  await page.getByRole("button", { name: "次へ →" }).click();
  await expect(guide).toContainText("ジョヴァンニにいくら貸している?");
  // ジョヴァンニを貸し手とする「ジョヴァンニは…貸しがある」の形が残っていないこと
  await expect(guide).not.toContainText("ジョヴァンニは、いまいくら貸しがある");
  await expect(guide).toContainText("ジョヴァンニには、いまいくら貸しがある?");
});
