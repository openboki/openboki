import { expect, test } from "@playwright/test";

// Issue #742: 「仕入と売上」ステップ3で焼き菓子の仕入を正しく記帳すると、結果の表のもうけが
// 「当期純損失 △20,000」に変わるのに、本文も成功文も損失に触れなかった(#625は次の単元にだけ定義を置いた)
test("焼き菓子の仕入の後に出る当期純損失に、ステップ3の成功文が触れ、ステップ4の本文が用語リンク付きで触れる", async ({ page }) => {
  await page.goto("/units/merchandise/three-account-method");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const work = page.getByRole("region", { name: "ワークスペース" });
  await page.getByRole("button", { name: "次へ →" }).click();
  await work.getByLabel("借方の科目1").fill("仕入");
  await work.getByLabel("借方の金額1").fill("30000");
  await work.getByLabel("貸方の科目1").fill("現金");
  await work.getByLabel("貸方の金額1").fill("30000");
  await work.getByRole("button", { name: "記帳する" }).click();
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  await page.getByRole("button", { name: "次へ →" }).click();

  for (const [name, label] of [
    ["資産の予想", "減る"],
    ["負債の予想", "変わらない"],
    ["純資産の予想", "減る"],
    ["収益の予想", "変わらない"],
    ["費用の予想", "増える"],
  ] as const) {
    await page.getByRole("combobox", { name, exact: true }).selectOption({ label });
  }
  await page.getByRole("button", { name: "予想して記帳する" }).click();
  const success = page.getByRole("status").filter({ hasText: "できました" });
  await expect(success).toBeVisible();
  await expect(page.getByRole("region", { name: "結果" })).toContainText("当期純損失");

  // 予想課題の本文に書くと答えを先に明かすので、成功文が損失に触れる
  await expect(success).toContainText("当期純損失");
  await expect(success).toContainText("記帳の間違いではありません");

  // 損失の表を見ながら進む次のステップの本文が、用語リンク付きで当期純損失と△に触れる
  await page.getByRole("button", { name: "次へ →" }).click();
  const guide = page.getByRole("region", { name: "ガイド" });
  await expect(guide.getByRole("button", { name: "当期純損失" })).toBeVisible();
  await expect(guide).toContainText("△");
});
