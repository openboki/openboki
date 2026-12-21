import { expect, test } from "@playwright/test";

// 期中の売却 ステップ4で備品を帳簿価額420,000で消して差を売却益にした仕訳に、
// 売却益と売却損の取り違えだけが付き、累計額を残す誤りに触れなかった(Issue #1213)
test("期中の売却 ステップ4で備品を帳簿価額で消して売却益を書くと、累計額を残す誤りの説明が出る", async ({ page }) => {
  const work = page.getByRole("region", { name: "ワークスペース" });
  const status = page.getByRole("status");
  const next = page.getByRole("button", { name: "次へ →" });
  await page.goto("/units/depreciation/sale-during-period");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 8000 }).catch(() => {});
  await next.click();
  for (const v of ["60000", "420000"]) {
    await work.getByPlaceholder("金額(円)").fill(v);
    await work.getByRole("button", { name: "確認する" }).click();
    await expect(page.getByText("できました", { exact: true })).toBeVisible();
    await next.click();
  }
  await expect(page.getByText("ステップ4 / 8")).toBeVisible();
  await work.getByLabel("借方の科目1").fill("現金");
  await work.getByLabel("借方の金額1").fill("400000");
  await work.getByRole("button", { name: "行を追加" }).nth(0).click();
  await work.getByLabel("借方の科目2").fill("減価償却費");
  await work.getByLabel("借方の金額2").fill("60000");
  await work.getByLabel("貸方の科目1").fill("備品");
  await work.getByLabel("貸方の金額1").fill("420000");
  await work.getByRole("button", { name: "行を追加" }).nth(1).click();
  await work.getByLabel("貸方の科目2").fill("固定資産売却益");
  await work.getByLabel("貸方の金額2").fill("40000");
  await work.getByRole("button", { name: /記帳する/ }).click();
  await expect(status).toContainText("もう一歩");
  await expect(status).toContainText("取得原価の720,000");
  await expect(status).not.toContainText("売却益ではなく固定資産売却損を左に書きます");
});
