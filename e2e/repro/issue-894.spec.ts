import { expect, test, type Page } from "@playwright/test";

// Issue #894: 固定資産の売却で、累計額を消す行を減価償却費と書いて記帳すると、ステップ3は書き済みの売却損を
// 「差50,000は固定資産売却損で記録します」と説明し、ステップ5は汎用文だけが出ていた。
// 累計額の金額を減価償却費と書いた形には、累計額を消すことと減価償却費を計上することの違いを言う個別文を出す
type Line = [account: string, amount: number];

async function post(page: Page, debit: Line[], credit: Line[]) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  for (const [side, lines] of [["借方", debit], ["貸方", credit]] as const) {
    for (let i = 0; i < lines.length; i++) {
      if (i > 0 && (await work.getByLabel(`${side}の科目${i + 1}`).count()) === 0)
        await work.getByRole("button", { name: "行を追加" }).nth(side === "借方" ? 0 : 1).click();
      await work.getByLabel(`${side}の科目${i + 1}`).fill(lines[i][0]);
      await work.getByLabel(`${side}の金額${i + 1}`).fill(String(lines[i][1]));
    }
  }
  await work.getByRole("button", { name: "記帳する" }).click();
}

async function calc(page: Page, amount: string) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  await work.getByPlaceholder(/^金額\(/).fill(amount);
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(page.getByText("できました", { exact: true })).toBeVisible();
}

test("累計額を減価償却費と書いた誤答に、売却の差額の説明や汎用文ではなく累計額を消す行の違いを出す", async ({ page }) => {
  const next = page.getByRole("button", { name: "次へ →" });
  const status = page.getByRole("status");
  await page.goto("/units/depreciation/sale-of-fixed-assets");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  await next.click();
  await calc(page, "900000");
  await next.click();

  // ステップ3: 累計額300,000の代わりに減価償却費
  await post(page, [["現金", 850000], ["減価償却費", 300000], ["固定資産売却損", 50000]], [["車両運搬具", 1200000]]);
  await expect(page.getByText("もう一歩")).toBeVisible();
  await expect(status).not.toContainText("固定資産売却損という別の費用で記録します");
  await expect(status).toContainText("車両運搬具減価償却累計額");
  await expect(page.getByText("よくある思い込み")).toHaveCount(0);

  // 差額50,000を減価償却費にした形は、従来の誤解のまま
  await post(page, [["現金", 850000], ["車両運搬具減価償却累計額", 300000], ["減価償却費", 50000]], [["車両運搬具", 1200000]]);
  await expect(status).toContainText("固定資産売却損という別の費用で記録します");

  await post(page, [["現金", 850000], ["車両運搬具減価償却累計額", 300000], ["固定資産売却損", 50000]], [["車両運搬具", 1200000]]);
  await expect(page.getByText("できました", { exact: true })).toBeVisible();
  await next.click();
  await calc(page, "30000");
  await next.click();

  // ステップ5: 累計額150,000の代わりに減価償却費
  await post(page, [["未収入金", 480000], ["減価償却費", 150000]], [["備品", 600000], ["固定資産売却益", 30000]]);
  await expect(page.getByText("もう一歩")).toBeVisible();
  await expect(status).not.toContainText("結果の表で何が動くはずか");
  await expect(status).toContainText("備品減価償却累計額");
});
