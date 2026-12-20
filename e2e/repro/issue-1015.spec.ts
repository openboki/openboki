import { expect, test } from "@playwright/test";

// Issue #1015: 期中の売却のステップ6は本文が「年度の9か月が過ぎました」と月数を先に渡していたので、
// ふりかえりが要点にする「その年に使った月数を数える」を学習者が一度も行わなかった。
// ステップ6は年度の始まりと売った日だけを渡し、月数の数え違いは誤答パターンで受ける
test("期中の売却 ステップ6は月数を本文で渡さず、数え違いの答えを説明で受けて、54,000の月割りを経た12,000で正解する", async ({ page }) => {
  await page.goto("/units/depreciation/sale-during-period");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const guide = page.getByRole("region", { name: "ガイド" });
  const work = page.getByRole("region", { name: "ワークスペース" });
  const next = () => page.getByRole("button", { name: "次へ →" }).click();
  const status = page.getByRole("status");
  const done = status.filter({ hasText: "できました" });
  const miss = status.filter({ hasText: "もう一歩" });
  const calc = async (v: string) => {
    await work.getByPlaceholder(/金額/).fill(v);
    await work.getByRole("button", { name: "確認する" }).click();
  };
  const post = async (debit: [string, string][], credit: [string, string][]) => {
    for (const [side, lines] of [["借方", debit], ["貸方", credit]] as const) {
      for (let i = 0; i < lines.length; i++) {
        if (i > 0) await work.getByRole("button", { name: "行を追加" }).nth(side === "借方" ? 0 : 1).click();
        await work.getByLabel(`${side}の科目${i + 1}`).fill(lines[i][0]);
        await work.getByLabel(`${side}の金額${i + 1}`).fill(lines[i][1]);
      }
    }
    await work.getByRole("button", { name: "記帳する" }).click();
  };
  await next();
  await calc("60000");
  await expect(done).toBeVisible();
  await next();
  await calc("420000");
  await expect(done).toBeVisible();
  await next();
  await post([["現金", "400000"], ["備品減価償却累計額", "240000"], ["減価償却費", "60000"], ["固定資産売却損", "20000"]], [["備品", "720000"]]);
  await expect(done).toBeVisible();
  await next();
  await calc("80000");
  await expect(done).toBeVisible();
  await next();

  // ステップ6: 年度の始まりと売った日は渡すが、月数は渡さない
  await expect(guide).toContainText("スクーターはいくらの益?");
  await expect(guide).toContainText("12月31日");
  await expect(guide).toContainText("4月1日に始まった年度");
  await expect(guide).not.toContainText("9か月が過ぎ");
  await expect(guide).toContainText("月数を数える");

  // 8か月と数えた誤答(72,000 × 8 ÷ 12 = 48,000 → 帳簿価額204,000 → 益6,000)は数え方の説明で受ける
  await calc("6000");
  await expect(miss).toBeVisible();
  await expect(page.getByText("今年の分を8か月で計算しています")).toBeVisible();
  await expect(page.getByText("4月から12月までは9か月です")).toBeVisible();

  await calc("12000");
  await expect(done).toBeVisible();
  await expect(page.getByText("今年の分は54,000円、売る日の帳簿価額は198,000円")).toBeVisible();
});
