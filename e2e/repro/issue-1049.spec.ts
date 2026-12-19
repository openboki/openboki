import { expect, test } from "@playwright/test";

// ツアーを最後まで進めて「閉じる」で抜けたら、トップはチュートリアルの続きでなく次の単元を案内する
test("ツアーを閉じたあとのトップは「次の単元へ: 5つの要素と仕訳」", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /チュートリアルを始める/ }).first().click();
  const tour = page.getByRole("dialog", { name: "チュートリアル" });
  await tour.getByRole("button", { name: "はじめる" }).click();
  await tour.getByRole("button", { name: "次へ" }).click();
  await page.getByRole("button", { name: "次へ →" }).click();
  const work = page.getByRole("region", { name: "ワークスペース" });
  await work.getByLabel("借方の科目1").fill("現金");
  await work.getByLabel("借方の金額1").fill("100000");
  await tour.getByRole("button", { name: "次へ" }).click();
  await work.getByLabel("貸方の科目1").fill("資本金");
  await work.getByLabel("貸方の金額1").fill("100000");
  await tour.getByRole("button", { name: "次へ" }).click();
  await tour.getByRole("button", { name: "次へ" }).click();
  await work.getByRole("button", { name: "記帳する" }).click();
  await expect(page.getByText("できました", { exact: true })).toBeVisible();
  for (let i = 0; i < 4; i++) await tour.getByRole("button", { name: "次へ" }).click();
  await expect(tour.getByText("使い方は以上です", { exact: false })).toBeVisible();
  await tour.getByRole("button", { name: "閉じる" }).last().click();
  await expect(tour).toBeHidden();

  await page.goto("/");
  // 進捗の読み込みを待つ(読み込み前は「チュートリアルを始める」が一瞬出る)
  await expect(page.locator("main a").first()).not.toHaveText(/チュートリアルを始める|読み込み中/);
  await expect(page.locator("main a").first()).toHaveText("次の単元へ: 5つの要素と仕訳");
});
