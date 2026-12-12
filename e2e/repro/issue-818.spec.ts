import { expect, test, type Page } from "@playwright/test";

// 「返品と運賃」で、ステップ3に運賃まで戻した「買掛金12,000 / 仕入12,000」、
// ステップ5に買いの返品の形をそのまま写した「買掛金5,000 / 仕入5,000」を記帳すると、
// 既存の誤解で説明できるのに汎用文だけが出ていた(Issue #818)
type Line = [string, number];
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

test("運賃まで戻す返品と、売りの返品を買いの形で書く誤りに誤解が付く", async ({ page }) => {
  await page.goto("/units/merchandise/returns-and-costs");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const next = page.getByRole("button", { name: "次へ →" });
  const status = page.getByRole("status");
  const done = status.filter({ hasText: "できました" });
  const miss = status.filter({ hasText: "もう一歩" });
  await next.click();
  await post(page, [["仕入", 52000]], [["買掛金", 50000], ["現金", 2000]]);
  await expect(done).toBeVisible();
  await next.click();

  // ステップ3: 運賃2,000まで取り消す
  await post(page, [["買掛金", 12000]], [["仕入", 12000]]);
  await expect(miss).toContainText("返品は元の仕訳を丸ごと逆にする");
  await expect(miss).not.toContainText("金額をもう一度確かめましょう");

  await post(page, [["買掛金", 10000]], [["仕入", 10000]]);
  await expect(done).toBeVisible();
  await next.click();
  await post(page, [["売掛金", 30000], ["発送費", 1500]], [["売上", 30000], ["現金", 1500]]);
  await expect(done).toBeVisible();
  await next.click();

  // ステップ5: 買いの返品の形をそのまま写す
  await post(page, [["買掛金", 5000]], [["仕入", 5000]]);
  await expect(miss).toContainText("仕入の返品と売上の返品の取り違え");
  await expect(miss).not.toContainText("まだ合っていません");
});
