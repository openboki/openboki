import { test, expect, type Page } from "@playwright/test";

// debugのステップ6「写し忘れを見つける」まで進める
async function openDebugStep(page: Page) {
  await page.goto("/units/birth-of-double-entry/venture-profit-and-double-entry");
  await page.getByRole("button", { name: "今はしない" }).click().catch(() => {});
  const work = page.getByRole("region", { name: "ワークスペース" });
  const next = () => page.getByRole("button", { name: "次へ →" }).click();
  await next();
  await work.getByRole("textbox").first().fill("30");
  await work.getByRole("textbox").first().press("Enter");
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  await next();
  await next();
  await expect(page.getByText("ステップ4 /")).toBeVisible();
  await work.getByLabel("借方の科目1").fill("ジョヴァンニ");
  await work.getByLabel("借方の金額1").fill("60");
  await work.getByLabel("貸方の科目1").fill("胡椒(アレクサンドリア航海)");
  await work.getByLabel("貸方の金額1").fill("60");
  await work.getByRole("button", { name: "記帳する" }).click();
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  await next();
  await next();
  await expect(page.getByText("ステップ6 /")).toBeVisible();
  return work;
}

test("debugで直しかけた行から別の行を押して戻ると、直しかけた入力が戻る", async ({ page }) => {
  const work = await openDebugStep(page);
  let dialogs = 0;
  page.on("dialog", (d) => {
    dialogs++;
    void d.dismiss();
  });

  await work.getByRole("radio", { name: /^3行目/ }).check();
  await work.getByLabel("貸方の科目1").fill("ワイン(クレタ航海)");
  await work.getByLabel("貸方の金額1").fill("50");
  await work.getByRole("radio", { name: /^4行目/ }).check();
  await expect(work.getByLabel("貸方の金額1")).not.toHaveValue("50");
  await work.getByRole("radio", { name: /^3行目/ }).check();

  await expect(work.getByLabel("貸方の科目1")).toHaveValue("ワイン(クレタ航海)");
  await expect(work.getByLabel("貸方の金額1")).toHaveValue("50");
  expect(dialogs).toBe(0);

  // 直した下書きがあるので「← 前へ」は確かめる
  await page.getByRole("button", { name: "← 前へ" }).click();
  await expect.poll(() => dialogs).toBe(1);
  await expect(page.getByText("ステップ6 /")).toBeVisible();
});

test("debugで行を選んだだけなら、「← 前へ」は確認を出さずに戻る", async ({ page }) => {
  const work = await openDebugStep(page);
  let dialogs = 0;
  page.on("dialog", (d) => {
    dialogs++;
    void d.dismiss();
  });

  await work.getByRole("radio", { name: /^3行目/ }).check();
  await work.getByRole("radio", { name: /^4行目/ }).check();
  await page.getByRole("button", { name: "← 前へ" }).click();

  await expect(page.getByText("ステップ5 /")).toBeVisible();
  expect(dialogs).toBe(0);
});
