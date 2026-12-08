import { expect, test, type Page } from "@playwright/test";

// 期中の売却で、備品・車両運搬具を期首の帳簿価額(480,000 / 252,000)で消して累計額を残すと、
// 誤解「売っても累計額を残す」が付かず「使っている科目を見直しましょう」の汎用文だけが出ていた
type Line = [string, number];

async function post(page: Page, debit: Line[], credit: Line[]) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  const removable = work.locator("button[aria-label='行を削除']:not([disabled])");
  while ((await removable.count()) > 0) await removable.first().click();
  for (const [side, lines] of [["借方", debit], ["貸方", credit]] as const) {
    for (let i = 0; i < lines.length; i++) {
      if (i > 0) await work.getByRole("button", { name: "行を追加" }).nth(side === "借方" ? 0 : 1).click();
      await work.getByLabel(`${side}の科目${i + 1}`).fill(lines[i][0]);
      await work.getByLabel(`${side}の金額${i + 1}`).fill(String(lines[i][1]));
    }
  }
  await work.getByRole("button", { name: "記帳する" }).click();
}

test("期首の帳簿価額で固定資産を消す仕訳に「売っても累計額を残す」の誤解が付く", async ({ page }) => {
  await page.goto("/units/depreciation/sale-during-period");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const next = page.getByRole("button", { name: "次へ →" });
  const work = page.getByRole("region", { name: "ワークスペース" });
  const status = page.getByRole("status");
  const calc = async (v: number) => {
    await page.getByPlaceholder(/金額/).fill(String(v));
    await work.getByRole("button", { name: "確認する" }).click();
    await expect(status).toContainText("できました");
  };

  await next.click();
  await calc(60000);
  await next.click();
  await calc(420000);
  await next.click();
  await expect(page.getByText("ステップ4 / 8")).toBeVisible();
  await post(page, [["現金", 400000], ["減価償却費", 60000], ["固定資産売却損", 20000]], [["備品", 480000]]);
  await expect(status).toContainText("売っても累計額を残す");
  await expect(status).not.toContainText("使っている科目を見直しましょう");

  // ステップ4を正解で記帳してステップ7へ
  await post(page, [["現金", 400000], ["備品減価償却累計額", 240000], ["減価償却費", 60000], ["固定資産売却損", 20000]], [["備品", 720000]]);
  await expect(status).toContainText("できました");
  await next.click();
  await calc(80000);
  await next.click();
  await calc(12000);
  await next.click();
  await expect(page.getByText("ステップ7 / 8")).toBeVisible();
  await post(page, [["未収入金", 210000], ["減価償却費", 54000]], [["車両運搬具", 252000], ["固定資産売却益", 12000]]);
  await expect(status).toContainText("売っても累計額を残す");
  await expect(status).not.toContainText("使っている科目を見直しましょう");
});
