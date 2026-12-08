import { expect, test, type Page } from "@playwright/test";

// 「固定資産の売却」で軽バンを備品と書く誤答に「車も備品」が付かず、
// マシンを車両運搬具と書く誤答に向きの逆な「車も備品」が付く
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

test("備品と車両運搬具の取り違えに、向きの合う誤解の説明が付く", async ({ page }) => {
  await page.goto("/units/depreciation/sale-of-fixed-assets");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const work = page.getByRole("region", { name: "ワークスペース" });
  const next = page.getByRole("button", { name: "次へ →" });
  const status = page.getByRole("status").filter({ hasText: "もう一歩" });
  const answer = async (v: string) => {
    await work.getByPlaceholder(/金額/).fill(v);
    await work.getByRole("button", { name: "確認する" }).click();
  };

  await next.click();
  await answer("900000");
  await next.click();
  const vanDebit: Line[] = [["現金", "850000"], ["車両運搬具減価償却累計額", "300000"], ["固定資産売却損", "50000"]];
  await post(page, vanDebit, [["備品", "1200000"]]);
  await expect(status).toContainText("よくある思い込み: 車も備品");

  await post(page, vanDebit, [["車両運搬具", "1200000"]]);
  await next.click();
  await answer("30000");
  await next.click();
  await post(page, [["未収入金", "480000"], ["備品減価償却累計額", "150000"]], [["車両運搬具", "600000"], ["固定資産売却益", "30000"]]);
  await expect(status).toContainText("備品");
  await expect(status).not.toContainText("車も備品");
});
