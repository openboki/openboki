import { expect, test } from "@playwright/test";

// 「掛けで売る、掛けで買う」ステップ2で右を普通預金にすると、右を現金にしたときに付く
// 「掛けで買っても現金が減る」の誤解が付かず、汎用文だけが出ていた(Issue #693)
test.describe("掛け仕入の右をお金の科目にすると、払い先に合わせた説明と同じ誤解が出る", () => {
  for (const { account, word } of [
    { account: "普通預金", word: "口座" },
    { account: "現金", word: "現金は減りません" },
  ]) {
    test(`右を${account}にする`, async ({ page }) => {
      await page.goto("/units/merchandise/credit-transactions");
      await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
      const work = page.getByRole("region", { name: "ワークスペース" });
      await page.getByRole("button", { name: "次へ →" }).click();
      await work.getByLabel("借方の科目1").fill("仕入");
      await work.getByLabel("借方の金額1").fill("40000");
      await work.getByLabel("貸方の科目1").fill(account);
      await work.getByLabel("貸方の金額1").fill("40000");
      await work.getByRole("button", { name: /記帳する/ }).first().click();
      const status = page.getByRole("status").filter({ hasText: "もう一歩" });
      await expect(status).toBeVisible();
      await expect(status).toContainText(word);
      await expect(status).toContainText("よくある思い込み: 掛けで買っても現金が減る");
    });
  }
});
