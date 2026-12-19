import { expect, test, type Page } from "@playwright/test";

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

// Issue #904: 返品と運賃のステップ3・4の本文が、直後の記帳の答えを左右・金額まで先に書いていて、
// 運賃を仕入に含めるか発送費にするかを学習者が一度も自分で決めなかった
test("返品と運賃で、仕入の返品と発送運賃の記帳の答えを本文が先に書かず、運賃を仕入に入れると誤解が付く", async ({ page }) => {
  await page.goto("/units/merchandise/returns-and-costs");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const next = page.getByRole("button", { name: "次へ →" });
  const guide = page.getByRole("region", { name: "ガイド" });
  const status = page.getByRole("status").filter({ hasText: /もう一歩|できました/ });

  // ステップ2は単元で最初の記帳なので、見本として本文に左右が残る
  await next.click();
  await expect(page.getByText(/ステップ2 \//)).toBeVisible();
  await expect(guide).toContainText("左は仕入52,000");
  await post(page, [["仕入", 52000]], [["買掛金", 50000], ["現金", 2000]]);
  await expect(status).toContainText("できました");
  await next.click();

  // ステップ3: 本文は何が減るかで止め、左右と金額は書かない
  await expect(page.getByText(/ステップ3 \//)).toBeVisible();
  await expect(guide).not.toContainText("左に買掛金10,000、右に仕入10,000");
  await expect(guide).toContainText("買掛金(負債)も10,000減り");
  await post(page, [["買掛金", 10000]], [["仕入", 10000]]);
  await expect(status).toContainText("できました");
  await next.click();

  // ステップ4: 本文は運賃の行き先を問いで止める。仕入に入れると誤解が付き、発送費にすると通る
  await expect(page.getByText(/ステップ4 \//)).toBeVisible();
  await expect(guide).not.toContainText("左は売掛金30,000と発送費1,500、右は売上30,000と現金1,500です");
  await expect(guide).toContainText("仕入に含めるか発送費にするか");
  await post(page, [["売掛金", 30000], ["仕入", 1500]], [["売上", 30000], ["現金", 1500]]);
  await expect(status).toContainText("もう一歩");
  await expect(status).toContainText("よくある思い込み: 発送費を仕入に含める");

  await post(page, [["売掛金", 30000], ["発送費", 1500]], [["売上", 30000], ["現金", 1500]]);
  await expect(status).toContainText("できました");
});
