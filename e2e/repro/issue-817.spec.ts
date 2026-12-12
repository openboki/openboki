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

// Issue #817: 返品ステップで「売上 / 仕入」と書くと、既に書けている「右に仕入を書きます」だけが出て、
// 直すべき左(買掛金)に触れなかった。「売掛金 / 売上」も右の話だけで左に触れなかった
test("仕入の返品で売上を使った誤答に、売上が動かない理由と直すべき側の説明が出る", async ({ page }) => {
  await page.goto("/units/merchandise/returns-and-costs");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const next = page.getByRole("button", { name: "次へ →" });
  const status = page.getByRole("status");
  await next.click();
  await post(page, [["仕入", 52000]], [["買掛金", 50000], ["現金", 2000]]);
  await expect(status.filter({ hasText: "できました" })).toBeVisible();
  await next.click();
  await expect(page.getByText("ステップ3 / 8")).toBeVisible();

  // 右は合っているので、左の売上を買掛金に直す説明だけが出る
  await post(page, [["売上", 10000]], [["仕入", 10000]]);
  const miss = status.filter({ hasText: "もう一歩" });
  await expect(miss).toContainText("返品を新しい取引として記録");
  await expect(miss).toContainText("右の仕入は合っています");
  await expect(miss).toContainText("左は買掛金");
  await expect(miss).not.toContainText("右に仕入を書きます");

  // 左右とも売りの形なら、左の買掛金と右の仕入の両方に触れる
  await post(page, [["売掛金", 10000]], [["売上", 10000]]);
  await expect(miss).toContainText("返品を新しい取引として記録");
  await expect(miss).toContainText("左に買掛金10,000");
  await expect(miss).toContainText("右に10,000");

  // 左は合っているので、右の売上を仕入に直す説明だけが出る
  await post(page, [["買掛金", 10000]], [["売上", 10000]]);
  await expect(miss).toContainText("左の買掛金は合っています");
  await expect(miss).toContainText("右に仕入を書きます");
});
