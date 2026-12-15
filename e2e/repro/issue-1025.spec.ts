import { expect, test } from "@playwright/test";

// Issue #1025: #771で「小切手で払う」「細かい支払いを任せる」の期首を現金過不足(仮)に戻したあと、
// 次のテーマの債権・債務3単元の期首に決算の日の雑損1,000が残り、期中のまま断りなく雑損に変わって見えた
for (const [unit, title] of [
  ["cash-and-deposits/petty-cash", "細かい支払いを任せる"],
  ["receivables-and-payables/loans", "貸したお金、借りたお金"],
  ["receivables-and-payables/other-receivables-and-payables", "商品以外の後払いと手付金"],
  ["receivables-and-payables/temporary-and-deposits", "預かったお金、仮のお金"],
] as const) {
  test(`${title}の冒頭で、現金過不足(仮)が貸借対照表に残り、損益計算書に雑損が無い`, async ({ page }) => {
    await page.goto(`/units/${unit}`);
    const result = page.getByRole("region", { name: "結果" });
    await expect(result.getByText("支払家賃")).toBeVisible();
    await expect(result.getByText("現金過不足(仮)")).toBeVisible();
    await expect(result.getByText("雑損", { exact: true })).toHaveCount(0);
  });
}
