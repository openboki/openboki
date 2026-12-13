import { expect, type Page, test } from "@playwright/test";

// calcの金額とtweakのスライダーを入れかけたまま「← 前へ」を押すと、確認なしに消えていた(Issue #919)
async function openTweak(page: Page, dialogs: string[]) {
  page.on("dialog", (d) => {
    dialogs.push(d.message());
    void d.dismiss();
  });
  await page.goto("/units/depreciation/straight-line");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 3000 }).catch(() => {});
  const work = page.getByRole("region", { name: "ワークスペース" });
  await page.getByRole("button", { name: "次へ →" }).click();
  await work.getByLabel("借方の科目1").fill("車両運搬具");
  await work.getByLabel("借方の金額1").fill("1200000");
  await work.getByLabel("貸方の科目1").fill("現金");
  await work.getByLabel("貸方の金額1").fill("1200000");
  await work.getByRole("button", { name: "記帳する" }).click();
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  await page.getByRole("button", { name: "次へ →" }).click();
  return work;
}

test("tweakでスライダーを動かしかけて「← 前へ」を押すと確認が出て、断ればステップに留まる", async ({ page }) => {
  const dialogs: string[] = [];
  const work = await openTweak(page, dialogs);
  const slider = work.getByRole("slider");
  await slider.fill("2");
  await expect(slider).toHaveValue("2");
  await page.getByRole("button", { name: "← 前へ" }).click();
  expect(dialogs).toEqual(["動かした条件は消えます。前のステップに戻りますか?"]);
  await expect(slider).toHaveValue("2");
});

test("calcで金額を入れかけて「← 前へ」を押すと確認が出て、断ればステップに留まる", async ({ page }) => {
  const dialogs: string[] = [];
  const work = await openTweak(page, dialogs);
  await work.getByRole("slider").fill("6");
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  await page.getByRole("button", { name: "次へ →" }).click();
  await work.getByRole("slider", { name: /残存価額/ }).fill("300000");
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  await page.getByRole("button", { name: "次へ →" }).click();

  const amount = work.getByLabel(/初年度/);
  await amount.fill("12345");
  await page.getByRole("button", { name: "← 前へ" }).click();
  expect(dialogs).toEqual(["入力中の金額は消えます。前のステップに戻りますか?"]);
  await expect(amount).toHaveValue("12345");
});
