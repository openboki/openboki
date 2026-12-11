import { expect, test } from "@playwright/test";

// Issue #761: 用語「三分法」の例が「豆を30,000円で仕入れ、90,000円で売れた。もうけは差額として後で分かる」で、
// 単元「仕入と売上」の取引(豆30,000と焼き菓子20,000を仕入れ、合わせて90,000で売る。差40,000がもうけなのは全部売れたときだけ)と食い違っていた。
// 例は単元と同じ数字にし、差額がもうけになる条件を書く
test("用語集の三分法の例が単元の数字(仕入50,000、売上90,000)と揃い、差額がもうけになる条件を書く", async ({ page }) => {
  await page.goto("/glossary#three_account_method");
  const entry = page.locator('[id="three_account_method"]');
  await expect(entry).toContainText("三分法");
  await expect(entry).not.toContainText("豆を30,000円で仕入れたら仕入30,000、90,000円で売れたら売上90,000");
  await expect(entry).not.toContainText("もうけは差額として後で分かる");
  await expect(entry).toContainText("仕入50,000");
  await expect(entry).toContainText("売上90,000");
  await expect(entry).toContainText("全部売れたときだけ");
  await expect(entry).toContainText("繰越商品");
});
