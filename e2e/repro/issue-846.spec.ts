import { expect, test } from "@playwright/test";

// Issue #846: 計算の課題2つの答えが、問われる前の画面に出ていた。
// ステップ1の図は「売上原価 ?」で数字を伏せ、ステップ5は結果の損益計算書から読み取る課題として本文を寄せる
test("ステップ1の図に売上原価125,000が無く、ステップ5の本文は結果の損益計算書で確かめるよう促す", async ({ page }) => {
  await page.goto("/units/merchandise/cost-of-goods-sold");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const next = page.getByRole("button", { name: "次へ →" });
  const guide = page.getByRole("region", { name: "ガイド" });
  const work = page.getByRole("region", { name: "ワークスペース" });
  const result = page.getByRole("region", { name: "結果" });
  const status = page.getByRole("status").filter({ hasText: /もう一歩|できました/ });
  const post = async (debit: [string, number], credit: [string, number]) => {
    await work.getByLabel("借方の科目1").fill(debit[0]);
    await work.getByLabel("借方の科目1").press("Escape");
    await work.getByLabel("借方の金額1").fill(String(debit[1]));
    await work.getByLabel("貸方の科目1").fill(credit[0]);
    await work.getByLabel("貸方の科目1").press("Escape");
    await work.getByLabel("貸方の金額1").fill(String(credit[1]));
    await work.getByRole("button", { name: "記帳する", exact: true }).click();
  };

  // ステップ1: 図はステップ2の答えを見せず、「?」で止める
  await expect(guide).toContainText("売れ残り22,000を除く");
  await expect(guide).not.toContainText("売上原価125,000");
  await expect(guide).toContainText("売上原価 ?");

  await next.click();
  await page.getByPlaceholder("金額(円)").fill("125000");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(status).toContainText("できました");
  await next.click();
  await post(["仕入", 15000], ["繰越商品", 15000]);
  await expect(status).toContainText("できました");
  await next.click();
  await post(["繰越商品", 22000], ["仕入", 22000]);
  await expect(status).toContainText("できました");
  await next.click();

  // ステップ5: 結果ペインに当期純利益70,000が出ているので、本文はそれを読ませる課題として書く
  await expect(page.getByText(/ステップ5 \//)).toBeVisible();
  await expect(work).toContainText("当期純利益はいくらですか");
  await expect(result).toContainText("70,000");
  await expect(guide).toContainText("結果の損益計算書で確かめましょう");
  await expect(guide).not.toContainText("600,000を引きます");
  await page.getByPlaceholder("金額(円)").fill("70000");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(status).toContainText("できました");
});
