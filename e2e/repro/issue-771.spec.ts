import { expect, test } from "@playwright/test";

// Issue #771: 「金庫のお金が合わない」の決算の日に振り替えた雑損1,000を、期中の話の次の単元が期首に持ち込んでいた。
// 期中なので、正体の分からない1,000は雑損ではなく現金過不足(仮勘定)に預けたままにする
for (const [unit, title] of [
  ["checking-account", "小切手で払う"],
  ["petty-cash", "細かい支払いを任せる"],
] as const) {
  test(`${title}の冒頭の損益計算書に、決算の日の雑損を持ち込まない`, async ({ page }) => {
    await page.goto(`/units/cash-and-deposits/${unit}`);
    const result = page.getByRole("region", { name: "結果" });
    await expect(result.getByText("支払家賃")).toBeVisible();
    await expect(result.getByText("雑損", { exact: true })).toHaveCount(0);
    await expect(result.getByText("現金過不足(仮)")).toBeVisible();
  });
}

test("小切手で払うの冒頭で、現金過不足を預けたままだと断る", async ({ page }) => {
  await page.goto("/units/cash-and-deposits/checking-account");
  const guide = page.getByRole("region", { name: "ガイド" });
  await expect(guide.getByText("現金過不足に預けたまま")).toBeVisible();
});
