import { expect, test } from "@playwright/test";

// Issue #821: 2年目1年分の仕入132,000が、前の単元「返品と運賃」を終えた時点の1年目4か月の累計132,000と同じ数字で、
// 本文に断りが無かった。数字は変えず(運営者の決定(B))、ステップ1の本文で別の期の数字だと断る
test("売れ残りと売上原価 ステップ1: 仕入132,000が前の単元の累計とは別の期の数字だと本文で断る", async ({ page }) => {
  await page.goto("/units/merchandise/cost-of-goods-sold");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const guide = page.getByRole("region", { name: "ガイド" });
  await expect(guide).toContainText("2年目の決算の日");

  // 結果の損益計算書の仕入は132,000のまま
  const result = page.getByRole("region", { name: "結果" });
  await expect(result).toContainText(/仕入\s*132,000/);

  // 本文が、前の単元の仕入は1年目4か月分の累計で、ここの132,000は2年目1年分だと断る
  // (前の単元の終わりの仕入は#906でステップ7が足されて148,800になった。#1149)
  await expect(guide).toContainText("前の単元を終えたときの仕入は148,800円でした");
  await expect(guide).toContainText("1年目の4か月分の累計");
  await expect(guide).toContainText("2年目の1年分の仕入");

  // 前の単元の最後は当期純損失だったので、1年目のもうけ40,000円とのつながりも本文で示す
  await expect(guide).toContainText("4か月目には当期純損失でしたが");
});
