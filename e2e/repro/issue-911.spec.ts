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
  await work.getByRole("button", { name: "記帳する", exact: true }).click();
}

async function predict(page: Page, picks: Record<string, string>) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  for (const [name, label] of Object.entries(picks)) await work.getByLabel(`${name}の予想`, { exact: true }).selectOption({ label });
  await work.getByRole("button", { name: "予想して記帳する" }).click();
}

// Issue #911: 貸したお金、借りたお金の最後の課題(ステップ8)が、本文で要素を言い終えた4科目の箱分けで、
// 元本と利息の区別も利息の計算も使わずに終わっていた。元本と利息をまとめて払う新しい取引の記帳に置き換える
test("貸したお金、借りたお金の最後の課題が、元本と利息を分けて計算する記帳になっている", async ({ page }) => {
  await page.goto("/units/receivables-and-payables/loans");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const next = page.getByRole("button", { name: "次へ →" });
  const guide = page.getByRole("region", { name: "ガイド" });
  const work = page.getByRole("region", { name: "ワークスペース" });
  const status = page.getByRole("status").filter({ hasText: /もう一歩|できました/ });

  // ステップ2〜7を正答してステップ8へ
  await next.click();
  await post(page, [["貸付金", 100000]], [["普通預金", 100000]]);
  await expect(status).toContainText("できました");
  await next.click();
  await predict(page, { 資産: "増える", 負債: "変わらない", 純資産: "増える", 収益: "増える", 費用: "変わらない" });
  await expect(status).toContainText("できました");
  await next.click();
  await post(page, [["支払利息", 3000]], [["普通預金", 3000]]);
  await expect(status).toContainText("できました");
  await next.click();
  await work.getByPlaceholder("金額(円)").fill("1500");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(status).toContainText("できました");
  await next.click();
  await post(page, [["普通預金", 100000]], [["貸付金", 100000]]);
  await expect(status).toContainText("できました");
  await next.click();
  await predict(page, { 資産: "減る", 負債: "減る", 純資産: "変わらない", 収益: "変わらない", 費用: "変わらない" });
  await expect(status).toContainText("できました");
  await next.click();

  // ステップ8: 箱分けではなく記帳で、本文は箱の答えも利息の額も言わない(Issueの再現スクリプトの確認)
  await expect(page.getByText(/ステップ8 \//)).toBeVisible();
  await expect(guide).not.toContainText("「貸した・借りた」は権利と義務、「利息」はもうけと費用です");
  await expect(guide).not.toContainText("1,000円");
  await expect(page.getByRole("group", { name: "仕分けボード" })).toHaveCount(0);

  // 利息まで借入金で減らすと誤解が付く
  await post(page, [["借入金", 101000]], [["普通預金", 101000]]);
  await expect(status).toContainText("もう一歩");
  await expect(status).toContainText("よくある思い込み: 利息を払うと借入金が減る");

  // 返す前の元本300,000で利息を計算すると誤解が付く
  await post(page, [["借入金", 100000], ["支払利息", 1500]], [["普通預金", 101500]]);
  await expect(status).toContainText("もう一歩");
  await expect(status).toContainText("よくある思い込み: 返した元本にも利息を付ける");

  // 元本100,000と、残った元本200,000 × 2% × 3/12の利息1,000を分けた仕訳が通る
  await post(page, [["借入金", 100000], ["支払利息", 1000]], [["普通預金", 101000]]);
  await expect(status).toContainText("できました");
  await next.click();
  await expect(page.getByText(/ステップ9 \//)).toBeVisible();
});
