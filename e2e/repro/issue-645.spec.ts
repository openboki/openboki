import { expect, test, type Page } from "@playwright/test";

// 「返品と運賃」ステップ6で返品を引き忘れた52,000を答えると、説明は出るが誤解が付かない(Issue #645)
type Line = [string, string];

async function post(page: Page, debit: Line[], credit: Line[]) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  for (const [side, lines] of [["借方", debit], ["貸方", credit]] as const) {
    for (let i = 0; i < lines.length; i++) {
      if (i > 0) await work.getByRole("button", { name: "行を追加" }).nth(side === "借方" ? 0 : 1).click();
      await work.getByLabel(`${side}の科目${i + 1}`).fill(lines[i][0]);
      await work.getByLabel(`${side}の金額${i + 1}`).fill(lines[i][1]);
    }
  }
  await work.getByRole("button", { name: "記帳する" }).click();
}

test("今月の仕入に返品を引き忘れた52000を答えると誤解の説明が付く", async ({ page }) => {
  await page.goto("/units/merchandise/returns-and-costs");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const next = page.getByRole("button", { name: "次へ →" });
  const status = page.getByRole("status").filter({ hasText: "もう一歩" });
  const done = page.getByRole("status").filter({ hasText: "できました" });

  // ステップ2: 右を現金52,000にすると「掛けで買っても現金が減る」
  await next.click();
  await post(page, [["仕入", "52000"]], [["現金", "52000"]]);
  await expect(status).toContainText("よくある思い込み");
  await expect(status).toContainText("掛けで買っても現金が減る");
  await post(page, [["仕入", "52000"]], [["買掛金", "50000"], ["現金", "2000"]]);
  await expect(done).toBeVisible();

  await next.click();
  await post(page, [["買掛金", "10000"]], [["仕入", "10000"]]);
  await expect(done).toBeVisible();
  await next.click();
  await post(page, [["売掛金", "30000"], ["発送費", "1500"]], [["売上", "30000"], ["現金", "1500"]]);
  await expect(done).toBeVisible();

  // ステップ5: 右を現金にすると「売掛金は現金」
  await next.click();
  await post(page, [["売上", "5000"]], [["現金", "5000"]]);
  await expect(status).toContainText("よくある思い込み");
  await expect(status).toContainText("売掛金は現金");
  await post(page, [["売上", "5000"]], [["売掛金", "5000"]]);
  await expect(done).toBeVisible();

  // ステップ6: 返品を引き忘れた52,000に「返品を新しい取引として記録」
  await next.click();
  const work = page.getByRole("region", { name: "ワークスペース" });
  await work.getByRole("textbox").first().fill("52000");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(status).toContainText("返品した10,000分は仕入から引きます");
  await expect(status).toContainText("よくある思い込み");
  await expect(status).toContainText("返品を新しい取引として記録");
});
