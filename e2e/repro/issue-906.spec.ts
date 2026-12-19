import { expect, test, type Page } from "@playwright/test";

type Line = [string, number];
async function post(page: Page, debit: Line[], credit: Line[]) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  for (const [side, lines] of [["借方", debit], ["貸方", credit]] as const) {
    // 前の回答で増えた行が残るので、余る行は消してから埋める
    while ((await work.getByLabel(`${side}の科目${lines.length + 1}`).count()) > 0) {
      await work.locator(`[data-tour="journal-${side === "借方" ? "debit" : "credit"}"]`).getByRole("button", { name: "行を削除" }).last().click();
    }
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

// Issue #906: 返品と運賃の最後の課題(ステップ7)が、前の単元で仕分け済みの3科目と本文が「費用」と言った発送費の箱分けで、
// 返品の逆仕訳も運賃の行き先も確かめずに終わっていた。返品と運賃が混ざった新しい取引の記帳に置き換える
test("返品と運賃の最後の課題が、運賃の行き先と返品の逆仕訳を使う記帳になっている", async ({ page }) => {
  await page.goto("/units/merchandise/returns-and-costs");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const next = page.getByRole("button", { name: "次へ →" });
  const guide = page.getByRole("region", { name: "ガイド" });
  const work = page.getByRole("region", { name: "ワークスペース" });
  const status = page.getByRole("status").filter({ hasText: /もう一歩|できました/ });

  // ステップ2〜6を正答してステップ7へ
  await next.click();
  await post(page, [["仕入", 52000]], [["買掛金", 50000], ["現金", 2000]]);
  await expect(status).toContainText("できました");
  await next.click();
  await post(page, [["買掛金", 10000]], [["仕入", 10000]]);
  await expect(status).toContainText("できました");
  await next.click();
  await post(page, [["売掛金", 30000], ["発送費", 1500]], [["売上", 30000], ["現金", 1500]]);
  await expect(status).toContainText("できました");
  await next.click();
  await post(page, [["売上", 5000]], [["売掛金", 5000]]);
  await expect(status).toContainText("できました");
  await next.click();
  await work.getByPlaceholder("金額(円)").fill("42000");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(status).toContainText("できました");
  await next.click();

  // ステップ7: 箱分けではなく記帳で、本文は箱の答えを言わない(Issueの再現スクリプトの確認)
  await expect(page.getByText(/ステップ7 \//)).toBeVisible();
  await expect(guide).not.toContainText("権利は資産、義務は負債です");
  await expect(page.getByRole("group", { name: "仕分けボード" })).toHaveCount(0);

  // 仕入れの運賃を発送費にすると誤解が付く
  await post(page, [["仕入", 20000], ["発送費", 800], ["買掛金", 4000]], [["買掛金", 20000], ["現金", 800], ["仕入", 4000]]);
  await expect(status).toContainText("もう一歩");
  await expect(status).toContainText("よくある思い込み: 仕入の運賃を別の費用にする");

  // 返した分を足すと誤解が付く
  await post(page, [["仕入", 24800]], [["買掛金", 24000], ["現金", 800]]);
  await expect(status).toContainText("もう一歩");
  await expect(status).toContainText("よくある思い込み: 返品を新しい取引として記録");

  // 運賃は仕入に含め、返した分だけ買掛金と仕入を減らす仕訳が通る
  await post(page, [["仕入", 20800], ["買掛金", 4000]], [["買掛金", 20000], ["現金", 800], ["仕入", 4000]]);
  await expect(status).toContainText("できました");
  await next.click();
  await expect(page.getByText(/ステップ8 \//)).toBeVisible();
});
