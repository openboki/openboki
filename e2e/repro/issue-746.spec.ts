import { expect, test, type Page } from "@playwright/test";

// 「返品と運賃」ステップ3で右を雑益(または左を雑損)にする、ステップ7で発送費を負債の箱に入れると、
// 既存の誤解「返品を新しい取引として記録」「費用と負債の混同」で説明できるのに付かず、汎用文だけが出ていた(Issue #746)
type Line = [string, number];
const unit = "/units/merchandise/returns-and-costs";

async function post(page: Page, debit: Line[], credit: Line[]) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  for (const [side, lines] of [["借方", debit], ["貸方", credit]] as const) {
    for (let i = 0; i < lines.length; i++) {
      if (i > 0 && (await work.getByLabel(`${side}の科目${i + 1}`).count()) === 0) {
        await work.getByRole("button", { name: "行を追加" }).nth(side === "借方" ? 0 : 1).click();
      }
      await work.getByLabel(`${side}の科目${i + 1}`).fill(lines[i][0]);
      await work.getByLabel(`${side}の金額${i + 1}`).fill(String(lines[i][1]));
    }
  }
  await page.keyboard.press("Escape");
  await work.getByRole("button", { name: "記帳する" }).click();
}

test("ステップ3の雑益・雑損とステップ7の発送費→負債に、既存の誤解が付く", async ({ page }) => {
  await page.goto(unit);
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const next = page.getByRole("button", { name: "次へ →" });
  const status = page.getByRole("status");
  const done = status.filter({ hasText: "できました" });
  const miss = status.filter({ hasText: "もう一歩" });
  const work = page.getByRole("region", { name: "ワークスペース" });

  // ステップ2: 運賃ごと仕入れる
  await next.click();
  await post(page, [["仕入", 52000]], [["買掛金", 50000], ["現金", 2000]]);
  await expect(done).toBeVisible();
  await next.click();

  // ステップ3: 返品の右を雑益にする(Issue #746)
  await post(page, [["買掛金", 10000]], [["雑益", 10000]]);
  await expect(miss).toBeVisible();
  await expect(miss).toContainText("返品を新しい取引として記録");

  // 左を雑損にする(Issue #746のコメント)
  await post(page, [["雑損", 10000]], [["仕入", 10000]]);
  await expect(miss).toBeVisible();
  await expect(miss).toContainText("返品を新しい取引として記録");

  await post(page, [["買掛金", 10000]], [["仕入", 10000]]);
  await expect(done).toBeVisible();
  await next.click();

  // ステップ4〜6を正答してステップ7へ
  await post(page, [["売掛金", 30000], ["発送費", 1500]], [["売上", 30000], ["現金", 1500]]);
  await expect(done).toBeVisible();
  await next.click();
  await post(page, [["売上", 5000]], [["売掛金", 5000]]);
  await expect(done).toBeVisible();
  await next.click();
  await work.getByPlaceholder(/金額/).fill("42000");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(done).toBeVisible();
  await next.click();

  // ステップ7: 発送費だけを負債の箱に入れる(Issue #746)
  const board = page.getByRole("group", { name: "仕分けボード" });
  const boxes = { 発送費: "▲ 負債", 仕入: "－ 費用", 買掛金: "▲ 負債", 売掛金: "◆ 資産" };
  for (const [item, box] of Object.entries(boxes)) {
    await board.getByRole("button", { name: new RegExp("^" + item) }).first().click();
    await board.getByRole("button").filter({ hasText: `${box} ←` }).click();
  }
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(miss).toBeVisible();
  await expect(miss).toContainText("費用と負債の混同");
});
