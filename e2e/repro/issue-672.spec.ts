import { expect, test, type Page } from "@playwright/test";

// 「返品と運賃」で、返品の逆仕訳に運賃の行まで入れて元の仕訳を丸ごと逆にすると、ステップ3(仕入の返品)は当たらない誤解
// 「掛けで買っても現金が減る」、ステップ5(売上の返品)は汎用文だけが出て、運賃は戻らないことに触れなかった(Issue #672)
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

test("返品で運賃の行まで取り消すと、運賃は戻らないことを説明する(返品と運賃 ステップ3・5)", async ({ page }) => {
  await page.goto("/units/merchandise/returns-and-costs");
  const next = page.getByRole("button", { name: "次へ →" });
  const wrong = page.getByRole("status").filter({ hasText: "もう一歩" });
  const done = page.getByRole("status").filter({ hasText: "できました" });
  await next.click();
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 3000 }).catch(() => {});

  // ステップ2を正しく記帳してステップ3へ
  await post(page, [["仕入", "52000"]], [["買掛金", "50000"], ["現金", "2000"]]);
  await expect(done).toBeVisible();
  await next.click();

  // ステップ3: 現金2,000の行まで逆にする
  await post(page, [["買掛金", "10000"], ["現金", "2000"]], [["仕入", "12000"]]);
  await expect(wrong).toBeVisible();
  await expect(wrong).not.toContainText("掛けで買っても現金が減る");
  await expect(wrong).toContainText("よくある思い込み: 返品は元の仕訳を丸ごと逆にする");
  await expect(wrong).toContainText("運賃");

  // ステップ3・4を正しく記帳してステップ5へ
  await post(page, [["買掛金", "10000"]], [["仕入", "10000"]]);
  await expect(done).toBeVisible();
  await next.click();
  await post(page, [["売掛金", "30000"], ["発送費", "1500"]], [["売上", "30000"], ["現金", "1500"]]);
  await expect(done).toBeVisible();
  await next.click();

  // ステップ5: 発送費と現金1,500の行まで逆にする
  await post(page, [["売上", "5000"], ["現金", "1500"]], [["売掛金", "5000"], ["発送費", "1500"]]);
  await expect(wrong).toBeVisible();
  await expect(wrong).toContainText("よくある思い込み: 返品は元の仕訳を丸ごと逆にする");
  await expect(wrong).toContainText("運賃");
});
