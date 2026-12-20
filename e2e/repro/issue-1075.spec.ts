import { expect, test } from "@playwright/test";

// Issue #1075: 歴史パスで「航海の儲けと複式の発見」を開くと、複式を発見するステップ3より前の
// ステップ1から試算が「左右の合計は一致しています」と出るのに、本文がその欄に触れていなかった。
// 結果ペインは変えず、ステップ1の本文で試算の欄を断り、ステップ3の「元帳に現れました」を
// ステップ1から見えている元帳と食い違わない言い方にする
const unitPath = "/units/birth-of-double-entry/venture-profit-and-double-entry";

async function openUnit(page: import("@playwright/test").Page) {
  await page.goto(unitPath);
  const skip = page.getByRole("button", { name: "今はしない" });
  if (await skip.isVisible().catch(() => false)) await skip.click();
  await expect(page.getByText(/ステップ1 \//)).toBeVisible();
}

test("ステップ1で試算の左右一致を見せるなら、本文がその欄に触れている", async ({ page }) => {
  await openUnit(page);
  const result = page.getByRole("region", { name: "結果" });
  const guide = page.getByRole("region", { name: "ガイド" });
  await expect(result.getByText("左右の合計は一致しています")).toBeVisible();
  await expect(guide).toContainText("試算");
});

test("ステップ3の本文は、ステップ1から見えている元帳を「現れました」と言わない", async ({ page }) => {
  await openUnit(page);
  const next = page.getByRole("button", { name: "次へ →" });
  const guide = page.getByRole("region", { name: "ガイド" });
  const work = page.getByRole("region", { name: "ワークスペース" });
  await next.click();
  await expect(guide).toContainText("航海1口のページ");
  // ステップ2の課題を解かないと「次へ →」が有効にならない
  await work.getByPlaceholder("金額(ドゥカート)").fill("30");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(page.getByRole("status").filter({ hasText: "30ドゥカートです" })).toBeVisible();
  await next.click();
  await expect(guide).toContainText("写し忘れ");
  await expect(guide).toContainText("仕訳帳");
  await expect(guide).not.toContainText("元帳に現れました");
  // 本文が言う試算の合計(390 → 540)が、結果ペインの実際の数字と合っている
  const trial = page.getByRole("region", { name: "結果" }).getByRole("region", { name: "試算" });
  const totals = trial.getByRole("row", { name: /^合計/ }).getByRole("cell");
  await expect(totals.nth(1)).toHaveText("540");
  await expect(totals.nth(2)).toHaveText("540");
});
