import { test, expect, devices } from "@playwright/test";

const { defaultBrowserType: _omit, ...iPhone } = devices["iPhone 13"];
test.use({ ...iPhone });

// 売れ残りと売上原価のステップ4は#845で予想から記帳に変わったので、5要素すべてを予想する三分法のステップ4(#980で売上の予想に変わった)で見る
test("スマホ幅の予想のselectは、他の入力欄と同じ16px以上で高さも揃っている", async ({ page }) => {
  await page.goto("/units/merchandise/three-account-method");
  await page.getByRole("button", { name: "今はしない" }).tap({ timeout: 3000 }).catch(() => {});
  const next = page.getByRole("button", { name: "次へ →" }).first();
  const post = async (amount: string) => {
    await page.getByRole("tablist", { name: "ペインの切り替え" }).getByRole("tab", { name: "ワークスペース" }).tap();
    await page.getByLabel("借方の科目1").fill("仕入");
    await page.getByLabel("借方の金額1").fill(amount);
    await page.getByLabel("貸方の科目1").fill("現金");
    await page.getByLabel("貸方の金額1").fill(amount);
    await page.getByRole("button", { name: "記帳する" }).tap();
    await expect(page.getByRole("status").getByText("できました")).toBeVisible();
    await page.getByRole("tablist", { name: "ペインの切り替え" }).getByRole("tab", { name: "ガイド" }).tap();
  };
  await next.tap();
  await expect(page.getByText(/ステップ2 \//).first()).toBeVisible();
  await post("30000");
  await next.tap();
  await expect(page.getByText(/ステップ3 \//).first()).toBeVisible();
  await post("20000");
  await next.tap();
  await expect(page.getByText(/ステップ4 \//).first()).toBeVisible();
  await page.getByRole("tablist", { name: "ペインの切り替え" }).getByRole("tab", { name: "ワークスペース" }).tap();
  for (const label of ["資産", "負債", "純資産", "収益", "費用"]) {
    const select = page.getByLabel(`${label}の予想`, { exact: true });
    await expect(select).toBeVisible();
    const m = await select.evaluate((e) => ({ fontSize: parseFloat(getComputedStyle(e).fontSize), height: e.getBoundingClientRect().height }));
    expect(m.fontSize, label).toBeGreaterThanOrEqual(16);
    expect(m.height, label).toBeGreaterThanOrEqual(32);
  }
});
