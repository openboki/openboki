import { expect, test, type Page } from "@playwright/test";

// 「固定資産の売却」で、資産を帳簿価額で右に消し累計額も左で消して差を売却益にすると、
// ステップ3は「売却益ではなく売却損」、ステップ5は「累計額150,000も左で消しましょう」と、
// 累計額を2回引いた誤りと違う説明が出ていた(Issue #831)
type Line = [string, string];

async function post(page: Page, debit: Line[], credit: Line[]) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  const removable = work.locator("button[aria-label='行を削除']:not([disabled])");
  while ((await removable.count()) > 0) await removable.first().click();
  for (const [side, lines] of [["借方", debit], ["貸方", credit]] as const) {
    for (let i = 0; i < lines.length; i++) {
      if (i > 0) await work.getByRole("button", { name: "行を追加" }).nth(side === "借方" ? 0 : 1).click();
      await work.getByLabel(`${side}の科目${i + 1}`).fill(lines[i][0]);
      await work.getByLabel(`${side}の金額${i + 1}`).fill(lines[i][1]);
    }
  }
  await page.keyboard.press("Escape");
  await work.getByRole("button", { name: "記帳する" }).click();
}

test("帳簿価額で消して累計額も消す誤答に、二重に引いていることを説明する", async ({ page }) => {
  await page.goto("/units/depreciation/sale-of-fixed-assets");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const work = page.getByRole("region", { name: "ワークスペース" });
  const next = page.getByRole("button", { name: "次へ →" });
  const wrong = page.getByRole("status").filter({ hasText: "もう一歩" });
  const answer = async (v: string) => {
    await work.getByPlaceholder(/金額/).fill(v);
    await work.getByRole("button", { name: "確認する" }).click();
  };

  await next.click();
  await answer("900000");
  await next.click();
  // ステップ3: 車両運搬具を帳簿価額900,000で消し、累計額300,000も左で消す
  await post(page, [["現金", "850000"], ["車両運搬具減価償却累計額", "300000"]], [["車両運搬具", "900000"], ["固定資産売却益", "250000"]]);
  await expect(wrong).toBeVisible();
  await expect(wrong).toContainText("2回引く");
  await expect(wrong).toContainText("資産は帳簿価額で載っている");
  await expect(wrong).not.toContainText("売却益ではなく固定資産売却損");
  await post(page, [["現金", "850000"], ["車両運搬具減価償却累計額", "300000"], ["固定資産売却損", "50000"]], [["車両運搬具", "1200000"]]);
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();

  await next.click();
  await answer("30000");
  await next.click();
  // ステップ5: 備品を帳簿価額450,000で消し、累計額150,000も左で消す
  await post(page, [["未収入金", "480000"], ["備品減価償却累計額", "150000"]], [["備品", "450000"], ["固定資産売却益", "180000"]]);
  await expect(wrong).toBeVisible();
  await expect(wrong).toContainText("2回引く");
  await expect(wrong).toContainText("資産は帳簿価額で載っている");
  await expect(wrong).not.toContainText("累計額150,000も左で消しましょう");
});
