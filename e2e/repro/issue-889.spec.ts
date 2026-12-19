import { expect, test } from "@playwright/test";

// Issue #889: 定額法 ステップ4で軽バンの残存価額を300,000円と見込んだ直後、ステップ5が理由を言わずに
// 「残存価額ゼロで進めます」と切り替え、ステップ8の成功文で帳簿価額がゼロになるのと食い違って見えた。
// ステップ5の冒頭に、売れる見込みを当てにせずゼロと見積もる理由を書く
test("定額法 ステップ5: 残存価額をゼロで進める理由が本文に出る", async ({ page }) => {
  const guide = page.getByRole("region", { name: "ガイド" });
  const work = page.getByRole("region", { name: "ワークスペース" });
  const done = page.getByRole("status").filter({ hasText: "できました" });
  const next = () => page.getByRole("button", { name: "次へ →" }).click();

  await page.goto("/units/depreciation/straight-line");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 8000 }).catch(() => {});
  await next();
  await work.getByLabel("借方の科目1").fill("車両運搬具");
  await work.getByLabel("借方の金額1").fill("1200000");
  await work.getByLabel("貸方の科目1").fill("現金");
  await work.getByLabel("貸方の金額1").fill("1200000");
  await work.getByRole("button", { name: "記帳する" }).click();
  await expect(done).toBeVisible();
  await next();
  await work.getByRole("slider", { name: /耐用年数/ }).fill("6");
  await expect(done).toBeVisible();
  await next();

  // ステップ4は軽バンの残存価額を300,000円の見込みとして結ぶ
  await expect(page.getByText("ステップ4 / 9")).toBeVisible();
  await work.getByRole("slider", { name: /残存価額/ }).fill("300000");
  await expect(done).toBeVisible();
  await expect(done).toContainText("300,000円が、6年乗った軽バンを中古車として売れそうな見込みの額");
  await next();

  // ステップ5は、その見込みを当てにせずゼロと見積もる理由を言ってから切り替える
  await expect(page.getByText("ステップ5 / 9")).toBeVisible();
  await expect(guide).toContainText("6年先に本当に300,000円で売れるかは分からない");
  await expect(guide).toContainText("残存価額をゼロと見積もる");
  await expect(guide).toContainText("ここから先は、残存価額ゼロ・耐用年数6年で進めます");
});
