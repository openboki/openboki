import { expect, test } from "@playwright/test";

// Issue #994: 固定資産の売却 ステップ4(calc)の見出しが「高く売れそう」、問いが「固定資産売却益はいくらですか」と
// 益であることを先に言い、損か益かを学習者が判断する課題が単元に無かった。
// 問いを帳簿価額との差の符号で損益を判定する形にし、-30000は損益の取り違えの誤解として返す
test("固定資産の売却 ステップ4の問いが損か益かを先に言わず、-30000は損益の取り違えになる", async ({ page }) => {
  const work = page.getByRole("region", { name: "ワークスペース" });
  const guide = page.getByRole("region", { name: "ガイド" });
  const next = page.getByRole("button", { name: "次へ →" });
  await page.goto("/units/depreciation/sale-of-fixed-assets");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  await next.click();
  await page.getByPlaceholder(/金額/).fill("900000");
  await page.getByRole("button", { name: "確認する" }).click();
  await expect(page.getByText("できました", { exact: true })).toBeVisible();
  await next.click();
  await work.getByRole("button", { name: "行を追加" }).nth(0).click();
  await work.getByRole("button", { name: "行を追加" }).nth(0).click();
  await work.getByLabel("借方の科目1").fill("車両運搬具減価償却累計額");
  await work.getByLabel("借方の金額1").fill("300000");
  await work.getByLabel("借方の科目2").fill("現金");
  await work.getByLabel("借方の金額2").fill("850000");
  await work.getByLabel("借方の科目3").fill("固定資産売却損");
  await work.getByLabel("借方の金額3").fill("50000");
  await work.getByLabel("貸方の科目1").fill("車両運搬具");
  await work.getByLabel("貸方の金額1").fill("1200000");
  await work.getByRole("button", { name: "記帳する" }).click();
  await expect(page.getByText("できました", { exact: true })).toBeVisible();
  await next.click();
  await expect(page.getByText("ステップ4 / 8")).toBeVisible();

  // 見出しと問いが益であることを先に言わない
  await expect(guide).not.toContainText("高く売れそう");
  await expect(guide).not.toContainText("固定資産売却益はいくらですか");
  await expect(guide).toContainText("損ならマイナス");

  // 損と取り違えて-30000と答えると、損益の取り違えの説明が出る
  await page.getByPlaceholder(/金額/).fill("-30000");
  await page.getByRole("button", { name: "確認する" }).click();
  await expect(page.getByText("損ではなく益です")).toBeVisible();

  await page.getByPlaceholder(/金額/).fill("30000");
  await page.getByRole("button", { name: "確認する" }).click();
  await expect(page.getByText("できました", { exact: true })).toBeVisible();
});
