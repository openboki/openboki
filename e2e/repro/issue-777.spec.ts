import { expect, test, type Page } from "@playwright/test";

// 「固定資産の売却」で売却の差を雑損・雑益に書く、代金を未収入金にする誤答に専用の説明が出ない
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
  await work.getByRole("button", { name: "記帳する" }).click();
}

test("売却の差を雑損・雑益に書く、代金を未収入金にする誤答に専用の説明が出る", async ({ page }) => {
  await page.goto("/units/depreciation/sale-of-fixed-assets");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const work = page.getByRole("region", { name: "ワークスペース" });
  const next = page.getByRole("button", { name: "次へ →" });
  const wrong = page.getByRole("status").filter({ hasText: "もう一歩" });
  const answer = async (v: string) => {
    await work.getByPlaceholder(/金額/).fill(v);
    await work.getByRole("button", { name: "確認する" }).click();
  };
  const generic = "5つの要素の動きは合っています";

  await next.click();
  await answer("900000");
  await next.click();
  await post(page, [["現金", "850000"], ["車両運搬具減価償却累計額", "300000"], ["雑損", "50000"]], [["車両運搬具", "1200000"]]);
  await expect(wrong).toBeVisible();
  await expect(wrong).not.toContainText(generic);
  await expect(wrong).toContainText("固定資産売却損");
  await expect(wrong).toContainText("売却の差額を雑損・雑益にする");
  await post(page, [["未収入金", "850000"], ["車両運搬具減価償却累計額", "300000"], ["固定資産売却損", "50000"]], [["車両運搬具", "1200000"]]);
  await expect(wrong).toBeVisible();
  await expect(wrong).not.toContainText(generic);
  await expect(wrong).toContainText("きょう現金で受け取っています");
  await post(page, [["現金", "850000"], ["車両運搬具減価償却累計額", "300000"], ["固定資産売却損", "50000"]], [["車両運搬具", "1200000"]]);
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();

  await next.click();
  await answer("30000");
  await next.click();
  await post(page, [["未収入金", "480000"], ["備品減価償却累計額", "150000"]], [["備品", "600000"], ["雑益", "30000"]]);
  await expect(wrong).toBeVisible();
  await expect(wrong).not.toContainText(generic);
  await expect(wrong).toContainText("固定資産売却益");
  await expect(wrong).toContainText("売却の差額を雑損・雑益にする");
});
