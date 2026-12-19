import { expect, test } from "@playwright/test";

// 「期中の売却」で売却の差額を雑損・雑益に書くと、前の単元では付く誤解が付かず汎用文だけが出た(Issue #1086)
test("期中の売却 ステップ4・7で差額を雑損・雑益にすると、売却の差額を雑損・雑益にする誤解が付く", async ({ page }) => {
  await page.goto("/units/depreciation/sale-during-period");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const work = page.getByRole("region", { name: "ワークスペース" });
  const next = () => page.getByRole("button", { name: "次へ →" }).click();
  const done = page.getByRole("status").filter({ hasText: "できました" });
  const calc = async (v: string) => {
    await work.getByPlaceholder(/金額/).fill(v);
    await work.getByRole("button", { name: "確認する" }).click();
    await expect(done).toBeVisible();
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
  await next();
  await calc("420000");
  await next();

  await post([["現金", "400000"], ["備品減価償却累計額", "240000"], ["減価償却費", "60000"], ["雑損", "20000"]], [["備品", "720000"]]);
  await expect(page.getByText("もう一歩")).toBeVisible();
  await expect(page.getByText("売却の差額を雑損・雑益にする")).toBeVisible();
  await expect(page.getByText("5つの要素の動きは合っています")).toHaveCount(0);

  await work.getByLabel("借方の科目4").fill("固定資産売却損");
  await work.getByRole("button", { name: "記帳する" }).click();
  await expect(done).toBeVisible();
  await next();
  await calc("80000");
  await next();
  await calc("12000");
  await next();

  await post([["未収入金", "210000"], ["車両運搬具減価償却累計額", "108000"], ["減価償却費", "54000"]], [["車両運搬具", "360000"], ["雑益", "12000"]]);
  await expect(page.getByText("もう一歩")).toBeVisible();
  await expect(page.getByText("売却の差額を雑損・雑益にする")).toBeVisible();
  await expect(page.getByText("5つの要素の動きは合っています")).toHaveCount(0);
});
