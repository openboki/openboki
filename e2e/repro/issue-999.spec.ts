import { expect, test } from "@playwright/test";

// Issue #999: 掛けで売る、掛けで買う ステップ4(calc)の答え40,000が、本文が読むよう指示する結果ペインの損益計算書に出ていた。
// 対比の問いに変えた後は、答えの20,000が結果ペインに無く、表の40,000を写すと不正解になる
test("掛けで売る、掛けで買う ステップ4は結果の表に無い数字を問い、表の当期純利益を写すと通らない", async ({ page }) => {
  const guide = page.getByRole("region", { name: "ガイド" });
  const work = page.getByRole("region", { name: "ワークスペース" });
  const result = page.getByRole("region", { name: "結果" });
  const status = page.getByRole("status");
  const next = page.getByRole("button", { name: "次へ →" });
  await page.goto("/units/merchandise/credit-transactions");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 8000 }).catch(() => {});
  await next.click();
  await work.getByLabel("借方の科目1").fill("仕入");
  await work.getByLabel("借方の金額1").fill("40000");
  await work.getByLabel("貸方の科目1").fill("買掛金");
  await work.getByLabel("貸方の金額1").fill("40000");
  await page.getByRole("button", { name: "記帳する" }).click();
  await expect(page.getByText("できました", { exact: true })).toBeVisible();
  await next.click();
  for (const [k, v] of [["資産", "増える"], ["負債", "変わらない"], ["純資産", "増える"], ["収益", "増える"], ["費用", "変わらない"]]) {
    await page.getByLabel(`${k}の予想`, { exact: true }).selectOption({ label: v });
  }
  await page.getByRole("button", { name: "予想して記帳する" }).click();
  await expect(page.getByText("できました", { exact: true })).toBeVisible();
  await next.click();
  await expect(page.getByText("ステップ4 / 8")).toBeVisible();

  await expect(guide).not.toContainText("ここまでの当期純利益を読んでみましょう");
  await expect(guide).toContainText("決まりだったら");
  // 現金720,000のような別の行に部分一致しないよう、損益計算書の節だけを見る
  const pl = result.locator("section", { hasText: "損益計算書" }).last();
  await expect(pl).toContainText(/当期純利益\s*40,000/);
  await expect(pl).not.toContainText("20,000");

  const amount = work.getByPlaceholder("金額(円)");
  await amount.fill("40000");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(status).toContainText("実際の当期純利益");
  await expect(page.getByText("できました", { exact: true })).not.toBeVisible();

  await amount.fill("20000");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(page.getByText("できました", { exact: true })).toBeVisible();
  await expect(status).toContainText("結果の損益計算書で実際の当期純利益を読んでみましょう");
});
