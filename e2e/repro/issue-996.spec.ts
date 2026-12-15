import { expect, test } from "@playwright/test";

// Issue #996: 図のキャプションが「1年目」を「決算の年度ではなく、使い始めてからの1年」と定義していたが、
// ステップ8と次の単元は1年目・2年目を決算の年度で数える。図の定義に従った800,000が「月割りを忘れる」になっていた
test("定額法 ステップ3: 図のキャプションが「1年目」を決算の年度でないと定義せず、12か月使った年の金額だと言う", async ({ page }) => {
  const guide = page.getByRole("region", { name: "ガイド" });
  const work = page.getByRole("region", { name: "ワークスペース" });
  const next = page.getByRole("button", { name: "次へ →" });

  await page.goto("/units/depreciation/straight-line");
  await next.click();
  await work.getByLabel("借方の科目1").fill("車両運搬具");
  await work.getByLabel("借方の金額1").fill("1200000");
  await work.getByLabel("貸方の科目1").fill("現金");
  await work.getByLabel("貸方の金額1").fill("1200000");
  await work.getByRole("button", { name: "記帳する" }).click();
  await expect(page.getByText("できました", { exact: true })).toBeVisible();
  await next.click();

  await expect(page.getByText("ステップ3 / 9")).toBeVisible();
  await expect(guide.getByText("決算の年度ではなく")).toHaveCount(0);
  await expect(guide).not.toContainText("使い始めてからの1年");
  await expect(guide).toContainText("12か月使った年の1年分");
});
