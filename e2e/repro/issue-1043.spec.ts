import { expect, test } from "@playwright/test";

// 「ヴェネツィア式とパチョーリ」ステップ6で、次のステップの振替「利益と損失 10 / 胡椒 10」だけを先に書くと、
// 絹を胡椒と取り違えた誤答向けの「絹の口のもうけを、胡椒の口へ移すのではありません」が出た(Issue #1043)
test("ヴェネツィア式とパチョーリ ステップ6で胡椒の損の振替だけを先に書くと、先取りとして扱われ、逆向きなら側の取り違えになる", async ({ page }) => {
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

  // 次のステップの振替(利益と損失 10 / 胡椒 10)だけを先に書く
  await work.getByLabel("借方の科目1").fill("利益と損失");
  await work.getByLabel("借方の金額1").fill("10");
  await work.getByLabel("貸方の科目1").fill("胡椒(アレクサンドリア航海)");
  await work.getByLabel("貸方の金額1").fill("10");
  await work.getByRole("button", { name: "記帳する" }).click();
  await expect(status).toBeVisible();
  await expect(status).not.toContainText("絹の口のもうけを、胡椒の口へ移すのではありません");
  await expect(status).toContainText("次のステップ");
  await expect(status).not.toContainText("航海の口を取り違える");

  // 逆向き(胡椒 10 / 利益と損失 10)は、左に残っている損を左に重ねる誤り
  await work.getByLabel("借方の科目1").fill("胡椒(アレクサンドリア航海)");
  await work.getByLabel("貸方の科目1").fill("利益と損失");
  await work.getByRole("button", { name: "記帳する" }).click();
  await expect(status).not.toContainText("左に30を書くのは胡椒ではなく絹のページです");
  await expect(status).toContainText("残高を移す側を取り違える");
});
