import { expect, test } from "@playwright/test";

// Issue #1012: ヴェネツィア式とパチョーリのステップ5「絹の口のもうけ」で、胡椒の損を引いた20と答えると
// 誤解名「損を引かずに今年のもうけ」が出て、損を引いた学習者の入力と逆のことを言っていた。
// 20は既存の誤解の説明がそのまま当てはまらないので、誤解カードを外して個別の説明文だけを出す
test("ステップ5で20と答えると、損を引いたことと食い違う誤解名が出ず、個別の説明文だけが出る", async ({ page }) => {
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
  await expect(page.getByText("ステップ5 / 10")).toBeVisible();
  await work.getByPlaceholder("金額(ドゥカート)").fill("20");
  await work.getByRole("button", { name: "確認する" }).click();
  const status = page.getByRole("status").filter({ hasText: "もう一歩" });
  await expect(status).toContainText("今年全体のもうけ");
  await expect(status).toContainText("絹の口だけのもうけ");
  await expect(status).not.toContainText("損を引かずに");
  await expect(status).not.toContainText("よくある思い込み");
});
