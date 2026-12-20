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

// Issue #1001: 掛けで売る、掛けで買うの最後の課題(ステップ7)が、本文と成功文で箱を言い終えた5科目の箱分けで、
// 掛けの日と入金の日の書き分けを確かめずに終わっていた。相手と金額を変えた掛け売上とその入金の記帳に置き換える
test("掛けで売る、掛けで買うの最後の課題が、新しい掛け売上と入金の書き分けを問う記帳になっている", async ({ page }) => {
  await page.goto("/units/merchandise/credit-transactions");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const next = page.getByRole("button", { name: "次へ →" });
  const guide = page.getByRole("region", { name: "ガイド" });
  const work = page.getByRole("region", { name: "ワークスペース" });
  const status = page.getByRole("status").filter({ hasText: /もう一歩|できました/ });

  // ステップ2〜6を正答してステップ7へ
  await next.click();
  await post(page, [["仕入", 40000]], [["買掛金", 40000]]);
  await expect(status).toContainText("できました");
  await next.click();
  for (const [k, v] of [["資産", "増える"], ["負債", "変わらない"], ["純資産", "増える"], ["収益", "増える"], ["費用", "変わらない"]]) {
    await work.getByLabel(`${k}の予想`, { exact: true }).selectOption({ label: v });
  }
  await work.getByRole("button", { name: "予想して記帳する" }).click();
  await expect(status).toContainText("できました");
  await next.click();
  await work.getByPlaceholder(/金額/).fill("20000");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(status).toContainText("できました");
  await next.click();
  await post(page, [["普通預金", 60000]], [["売掛金", 60000]]);
  await expect(status).toContainText("できました");
  await next.click();
  await post(page, [["買掛金", 40000]], [["現金", 40000]]);
  await expect(status).toContainText("できました");
  await next.click();

  // ステップ7: 箱分けではなく記帳で、本文は納品の日の仕訳を言わない(Issueの再現スクリプトの確認)
  await expect(page.getByText("ステップ7 / 8")).toBeVisible();
  await expect(page.getByRole("group", { name: "仕分けボード" })).toHaveCount(0);
  await expect(guide).not.toContainText("5つの箱");
  await expect(guide).not.toContainText("売掛金");

  // 入金の日にも売上を書くと誤解が付く
  await post(page, [["売掛金", 30000], ["普通預金", 30000]], [["売上", 30000], ["売上", 30000]]);
  await expect(status).toContainText("もう一歩");
  await expect(status).toContainText("よくある思い込み: 回収のときにもう一度売上");

  // 受け取る権利を買掛金にすると誤解が付く
  await post(page, [["買掛金", 30000], ["普通預金", 30000]], [["売上", 30000], ["買掛金", 30000]]);
  await expect(status).toContainText("もう一歩");
  await expect(status).toContainText("よくある思い込み: 売掛金と買掛金の取り違え");

  // 納品の日に売掛金と売上、月末に普通預金と売掛金の4行で通る
  await post(page, [["売掛金", 30000], ["普通預金", 30000]], [["売上", 30000], ["売掛金", 30000]]);
  await expect(status).toContainText("できました");
  await next.click();
  await expect(page.getByText("ステップ8 / 8")).toBeVisible();
});
