import { expect, test } from "@playwright/test";

// 絹の口のもうけに、ページの左100と右130を足した230と答えると、誤解が付かず汎用文だけが出た
test("ステップ5で左右を足した230と答えると、誤解の説明が付く", async ({ page }) => {
  await page.goto("/units/birth-of-double-entry/venetian-method-and-pacioli");
  const next = page.getByRole("button", { name: "次へ →" });
  const work = page.getByRole("region", { name: "ワークスペース" });
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  await next.click();
  await next.click();
  await work.getByLabel("借方の科目1").fill("絹(フランドル航海)");
  await work.getByLabel("借方の金額1").fill("100");
  await work.getByLabel("貸方の科目1").fill("ニッコロ");
  await work.getByLabel("貸方の金額1").fill("100");
  await work.getByRole("button", { name: "記帳する" }).click();
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  await next.click();
  await next.click();
  await work.getByPlaceholder("金額(ドゥカート)").fill("230");
  await work.getByRole("button", { name: "確認する" }).click();
  const wrong = page.getByRole("status").filter({ hasText: "もう一歩" });
  await expect(wrong).toContainText("よくある思い込み: かかった額と売った額を足す");
  await expect(wrong).not.toContainText("計算の式と、使う数字をもう一度確かめましょう");
});
