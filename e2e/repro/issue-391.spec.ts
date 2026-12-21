import { test, expect, devices } from "@playwright/test";

const { defaultBrowserType: _ignored, ...iPhone } = devices["iPhone 13"];
test.use(iPhone);

// 行の一覧を包むfieldsetをdisabledにすると、行内の用語ボタンまで無効になっていた。
// Issue #1102で一覧から科目名が消えたので、正解後も一覧の行を読める(無効になるのはradioだけ)ことを確かめる
test("debugを正解した後も、行の一覧の取引文を読める", async ({ page }) => {
  await page.goto("/units/birth-of-double-entry/venture-profit-and-double-entry");
  const skip = page.getByRole("button", { name: "今はしない" });
  if (await skip.isVisible().catch(() => false)) await skip.click();
  const next = () => page.getByRole("button", { name: "次へ →" }).click();
  const tab = (name: string) => page.getByRole("tablist", { name: "ペインの切り替え" }).getByRole("tab", { name }).click();
  const work = page.getByRole("region", { name: "ワークスペース" });

  await next();
  await tab("ワークスペース");
  await page.getByPlaceholder("金額(ドゥカート)").fill("30");
  await page.getByRole("button", { name: "確認する" }).click();
  await next();
  await next();
  await tab("ワークスペース");
  await work.getByLabel("借方の科目1").fill("ジョヴァンニ");
  await work.getByLabel("借方の金額1").fill("60");
  await work.getByLabel("貸方の科目1").fill("胡椒(アレクサンドリア航海)");
  await work.getByLabel("貸方の金額1").fill("60");
  await page.getByRole("button", { name: "記帳する" }).click();
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  await next();
  await next();
  await expect(page.getByText("ステップ6 / 9")).toBeVisible();

  await tab("ワークスペース");
  await work.getByRole("radio").nth(2).check();
  await work.getByLabel("借方の科目1").fill("ジョヴァンニ");
  await work.getByLabel("借方の金額1").fill("50");
  await work.getByLabel("貸方の科目1").fill("ワイン(クレタ航海)");
  await work.getByLabel("貸方の金額1").fill("50");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();

  await tab("ワークスペース");
  // 正解後に行を選び直せない挙動は保つ
  for (const radio of await work.getByRole("radio").all()) await expect(radio).toBeDisabled();
  const row = work.locator("label").filter({ has: page.getByRole("radio") }).first();
  await expect(row).toContainText("ワイン10樽を80ドゥカートで買った");
  await expect(row).toBeVisible();
});
