import { expect, test, type Page } from "@playwright/test";

// 「返品と運賃」ステップ2(運賃ごと仕入れる)で左を繰越商品・右を売掛金に、ステップ4(焼き菓子を送る)で左を買掛金にすると、
// 既存の誤解「仕入は資産」「売掛金と買掛金の取り違え」で説明できるのに汎用文だけが出ていた(Issue #669)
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
  await work.getByRole("button", { name: "記帳する", exact: true }).click();
}

test("仕入を繰越商品、売掛金と買掛金の取り違えに誤解の説明が付く(返品と運賃)", async ({ page }) => {
  await page.goto("/units/merchandise/returns-and-costs");
  const next = page.getByRole("button", { name: "次へ →" });
  const wrong = page.getByRole("status").filter({ hasText: "もう一歩" });
  const done = page.getByRole("status").filter({ hasText: "できました" });
  await next.click();
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 3000 }).catch(() => {});

  // ステップ2: 左を商品(繰越商品)にする
  await post(page, [["商品", "52000"]], [["買掛金", "50000"], ["現金", "2000"]]);
  await expect(wrong).toContainText("よくある思い込み: 仕入は資産");

  // ステップ2: 右を売掛金にする
  await post(page, [["仕入", "52000"]], [["売掛金", "50000"], ["現金", "2000"]]);
  await expect(wrong).toContainText("よくある思い込み: 売掛金と買掛金の取り違え");

  // ステップ2・3を正しく記帳してステップ4へ
  await post(page, [["仕入", "52000"]], [["買掛金", "50000"], ["現金", "2000"]]);
  await expect(done).toBeVisible();
  await next.click();
  await post(page, [["買掛金", "10000"]], [["仕入", "10000"]]);
  await expect(done).toBeVisible();
  await next.click();

  // ステップ4: 左を買掛金にする
  await post(page, [["買掛金", "30000"], ["発送費", "1500"]], [["売上", "30000"], ["現金", "1500"]]);
  await expect(wrong).toContainText("よくある思い込み: 売掛金と買掛金の取り違え");
});
