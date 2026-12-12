import { expect, test } from "@playwright/test";

// 未収入金の回収で負債「減る」と予想すると、汎用文だけが出て、同じ単元のステップ5・6で付く誤解「未収入金と未払金の取り違え」に触れなかった(固定資産の売却 ステップ7)
test("未収入金の回収で負債が減ると予想すると、未収入金と未払金の取り違えの説明が出る", async ({ page }) => {
  const work = page.getByRole("region", { name: "ワークスペース" });
  const next = () => page.getByRole("button", { name: "次へ →" }).click();
  const answer = async (v: string) => {
    await work.getByPlaceholder(/金額/).fill(v);
    await work.getByRole("button", { name: "確認する" }).click();
  };
  const post = async (debit: [string, number][], credit: [string, number][]) => {
    const removable = work.locator("button[aria-label='行を削除']:not([disabled])");
    while ((await removable.count()) > 0) await removable.first().click();
    for (const [side, lines] of [
      ["借方", debit],
      ["貸方", credit],
    ] as const) {
      for (let i = 0; i < lines.length; i++) {
        if (i > 0)
          await work
            .getByRole("button", { name: "行を追加" })
            .nth(side === "借方" ? 0 : 1)
            .click();
        await work.getByLabel(`${side}の科目${i + 1}`).fill(lines[i][0]);
        await work.getByLabel(`${side}の金額${i + 1}`).fill(String(lines[i][1]));
      }
    }
    await work.getByRole("button", { name: "記帳する" }).click();
  };

  await page.goto("/units/depreciation/sale-of-fixed-assets");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  await next();
  await answer("900000");
  await next();
  await post([["現金", 850000], ["車両運搬具減価償却累計額", 300000], ["固定資産売却損", 50000]], [["車両運搬具", 1200000]]);
  await next();
  await answer("30000");
  await next();
  await post([["未収入金", 480000], ["備品減価償却累計額", 150000]], [["備品", 600000], ["固定資産売却益", 30000]]);
  await next();
  const board = work.getByRole("group", { name: "仕分けボード" });
  for (const [chip, box] of [
    ["gain_on_sale_of_fixed_assets", "revenue"],
    ["loss_on_sale_of_fixed_assets", "expense"],
    ["accounts_receivable_other", "asset"],
    ["accumulated_depreciation_equipment", "asset"],
  ]) {
    await board.locator(`[data-chip="${chip}"]`).click();
    await board.locator(`[data-drop="${box}"]`).getByRole("button").first().click();
  }
  await work.getByRole("button", { name: "確認する" }).click();
  await next();

  // ステップ7: 未収入金を「後で払う義務」と取り違えて、負債が減ると予想する
  for (const [el, v] of [
    ["資産", "変わらない"],
    ["負債", "減る"],
    ["純資産", "変わらない"],
    ["収益", "変わらない"],
    ["費用", "変わらない"],
  ]) {
    await work.getByLabel(`${el}の予想`, { exact: true }).selectOption({ label: v });
  }
  await work.getByRole("button", { name: "予想して記帳する" }).click();
  const wrong = page.getByRole("status").filter({ hasText: "もう一歩" });
  await expect(wrong).toBeVisible();
  await expect(wrong).toContainText("未収入金");
  await expect(wrong).toContainText("よくある思い込み: 未収入金と未払金の取り違え");
});
