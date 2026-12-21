import { expect, test } from "@playwright/test";

// 「固定資産の売却」で累計額の行を書かず、受け取った代金の金額を増やして合計を合わせると、
// 「使っている科目を見直しましょう」の汎用文だけで累計額の消し忘れに触れなかった(Issue #1203)
const dismiss = (page: import("@playwright/test").Page) => page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});

test("ステップ3で累計額を書かず現金1,150,000で合計を合わせると、累計額の消し忘れの説明が出る", async ({ page }) => {
  const work = page.getByRole("region", { name: "ワークスペース" });
  const next = page.getByRole("button", { name: "次へ →" });
  await page.goto("/units/depreciation/sale-of-fixed-assets");
  await dismiss(page);
  await next.click();
  await page.getByPlaceholder(/金額/).fill("900000");
  await page.getByRole("button", { name: "確認する" }).click();
  await expect(page.getByText("できました", { exact: true })).toBeVisible();
  await next.click();
  await work.getByRole("button", { name: "行を追加" }).nth(0).click();
  await work.getByLabel("借方の科目1").fill("現金");
  await work.getByLabel("借方の金額1").fill("1150000");
  await work.getByLabel("借方の科目2").fill("固定資産売却損");
  await work.getByLabel("借方の金額2").fill("50000");
  await work.getByLabel("貸方の科目1").fill("車両運搬具");
  await work.getByLabel("貸方の金額1").fill("1200000");
  await work.getByRole("button", { name: "記帳する" }).click();
  const status = page.getByRole("status").filter({ hasText: "もう一歩" });
  await expect(status).toBeVisible();
  await expect(status).not.toContainText("使っている科目を見直しましょう");
  await expect(status).toContainText("車両運搬具減価償却累計額300,000");
  await expect(status).toContainText("850,000");
});

test("ステップ5で累計額を書かず未収入金630,000で合計を合わせると、累計額の消し忘れの説明が出る", async ({ page }) => {
  const work = page.getByRole("region", { name: "ワークスペース" });
  const next = page.getByRole("button", { name: "次へ →" });
  await page.goto("/units/depreciation/sale-of-fixed-assets");
  await dismiss(page);
  await next.click();
  await page.getByPlaceholder(/金額/).fill("900000");
  await page.getByRole("button", { name: "確認する" }).click();
  await expect(page.getByText("できました", { exact: true })).toBeVisible();
  await next.click();
  await work.getByRole("button", { name: "行を追加" }).nth(0).click();
  await work.getByRole("button", { name: "行を追加" }).nth(0).click();
  await work.getByLabel("借方の科目1").fill("現金");
  await work.getByLabel("借方の金額1").fill("850000");
  await work.getByLabel("借方の科目2").fill("車両運搬具減価償却累計額");
  await work.getByLabel("借方の金額2").fill("300000");
  await work.getByLabel("借方の科目3").fill("固定資産売却損");
  await work.getByLabel("借方の金額3").fill("50000");
  await work.getByLabel("貸方の科目1").fill("車両運搬具");
  await work.getByLabel("貸方の金額1").fill("1200000");
  await work.getByRole("button", { name: "記帳する" }).click();
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  await next.click();
  await page.getByPlaceholder(/金額/).fill("30000");
  await page.getByRole("button", { name: "確認する" }).click();
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  await next.click();
  await expect(page.getByText("ステップ5 / 8")).toBeVisible();
  await work.getByRole("button", { name: "行を追加" }).nth(1).click();
  await work.getByLabel("借方の科目1").fill("未収入金");
  await work.getByLabel("借方の金額1").fill("630000");
  await work.getByLabel("貸方の科目1").fill("備品");
  await work.getByLabel("貸方の金額1").fill("600000");
  await work.getByLabel("貸方の科目2").fill("固定資産売却益");
  await work.getByLabel("貸方の金額2").fill("30000");
  await work.getByRole("button", { name: "記帳する" }).click();
  const status = page.getByRole("status").filter({ hasText: "もう一歩" });
  await expect(status).toBeVisible();
  await expect(status).not.toContainText("使っている科目を見直しましょう");
  await expect(status).toContainText("備品減価償却累計額150,000");
  await expect(status).toContainText("480,000");
});
