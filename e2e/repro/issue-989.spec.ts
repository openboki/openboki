import { expect, test } from "@playwright/test";

// 本文が「元手を、帳簿では資本金と書きます」と言った直後に科目欄へ「元手」と打つと候補が0件で、
// 「候補から選んでください」と案内されていた(5つの要素と仕訳 ステップ2)
test("本文が「元手」と呼んだ資本金を、科目欄に「元手」と打って選べる", async ({ page }) => {
  await page.goto("/units/bookkeeping-basics/five-elements");
  await page.getByRole("button", { name: "次へ →" }).click();
  await expect(page.getByRole("region", { name: "ガイド" })).toContainText("元手を、帳簿では資本金と書きます");
  const work = page.getByRole("region", { name: "ワークスペース" });
  await work.getByLabel("貸方の科目1").click();
  await work.getByLabel("貸方の科目1").pressSequentially("元手");
  await expect(page.getByRole("listbox", { name: "科目の候補" }).getByRole("option", { name: /資本金/ })).toBeVisible();
});
