import { expect, test } from "@playwright/test";

// 「ヴェネツィア式とパチョーリ」ステップ6で、絹30を左に書いたうえに胡椒の口を足して移すと、
// 絹の代わりに胡椒を書いた誤答向けの「左に30を書くのは胡椒ではなく絹のページです」が出た(Issue #899)
test("ヴェネツィア式とパチョーリ ステップ6で絹30に胡椒の口を足して移すと、書いた内容に合った説明が出る", async ({ page }) => {
  await page.goto("/units/birth-of-double-entry/venetian-method-and-pacioli");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const work = page.getByRole("region", { name: "ワークスペース" });
  const next = () => page.getByRole("button", { name: "次へ →" }).click();
  const done = page.getByRole("status").filter({ hasText: "できました" });
  const status = page.getByRole("status").filter({ hasText: "もう一歩" });
  await next();
  await next();
  await work.getByLabel("借方の科目1").fill("絹(フランドル航海)");
  await work.getByLabel("借方の金額1").fill("100");
  await work.getByLabel("貸方の科目1").fill("ニッコロ");
  await work.getByLabel("貸方の金額1").fill("100");
  await work.getByRole("button", { name: "記帳する" }).click();
  await expect(done).toBeVisible();
  await next();
  await next();
  await work.locator("input").first().fill("30");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(done).toBeVisible();
  await next();
  await expect(page.getByText("ステップ6 / 10")).toBeVisible();

  // 借方に絹30と胡椒10、貸方に利益と損失40
  await work.getByLabel("借方の科目1").fill("絹(フランドル航海)");
  await work.getByLabel("借方の金額1").fill("30");
  await work.getByRole("button", { name: "行を追加" }).first().click();
  await work.getByLabel("借方の科目2").fill("胡椒(アレクサンドリア航海)");
  await work.getByLabel("借方の金額2").fill("10");
  await work.getByLabel("貸方の科目1").fill("利益と損失");
  await work.getByLabel("貸方の金額1").fill("40");
  await work.getByRole("button", { name: "記帳する" }).click();
  await expect(status).toBeVisible();
  await expect(status).not.toContainText("左に30を書くのは胡椒ではなく絹のページです");
  await expect(status).toContainText("絹の30を左に書くところは合っています");
  await expect(status).toContainText("残高を移す側を取り違える");

  // 胡椒の損の振替まで1本にまとめた仕訳(借方 絹30・利益と損失10 / 貸方 利益と損失30・胡椒10)
  await work.getByLabel("借方の科目2").fill("利益と損失");
  await work.getByLabel("貸方の金額1").fill("30");
  await work.getByRole("button", { name: "行を追加" }).nth(1).click();
  await work.getByLabel("貸方の科目2").fill("胡椒(アレクサンドリア航海)");
  await work.getByLabel("貸方の金額2").fill("10");
  await work.getByRole("button", { name: "記帳する" }).click();
  await expect(status).toContainText("胡椒の行と利益と損失の左の行は消しましょう");
  await expect(status).not.toContainText("右に30と書きます");
});
