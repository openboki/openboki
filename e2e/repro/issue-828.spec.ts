import { expect, test, type Page } from "@playwright/test";

// Issue #828: 「金庫のお金が合わない」で、純資産「増える」の予想(ステップ3)、右を通信費にした振り替え(ステップ5)、
// 雑損を収益の箱に入れた仕分け(ステップ7)に、誤解も向きの説明も付かず汎用文だけが出ていた
async function fill(page: Page, debit: [string, number], credit: [string, number]) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  await work.getByLabel("借方の科目1").fill(debit[0]);
  await work.getByLabel("借方の金額1").fill(String(debit[1]));
  await work.getByLabel("貸方の科目1").fill(credit[0]);
  await work.getByLabel("貸方の金額1").fill(String(credit[1]));
  await page.keyboard.press("Escape");
  await work.getByRole("button", { name: "記帳する" }).click();
}

test("金庫のお金が合わない: 想定できる3つの誤答に汎用文だけが出ない", async ({ page }) => {
  const work = page.getByRole("region", { name: "ワークスペース" });
  const status = page.getByRole("status").filter({ hasText: /もう一歩|できました/ });
  const next = () => page.getByRole("button", { name: "次へ →" }).click();

  await page.goto("/units/cash-and-deposits/cash-over-and-short");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 15000 }).catch(() => {});
  await next();
  await fill(page, ["現金過不足", 3000], ["現金", 3000]);
  await expect(status).toContainText("できました");
  await next();

  // ステップ3: 純資産「増える」
  await work.getByLabel("純資産の予想").selectOption("増える");
  await work.getByLabel("費用の予想").selectOption("増える");
  await work.getByRole("button", { name: "予想して記帳する" }).click();
  await expect(status).toContainText("もう一歩");
  await expect(status).not.toContainText("予想と実際の動きが違いました");
  await expect(status).toContainText("よくある思い込み: 費用を足してもうけにする");
  await next();

  await work.getByRole("textbox").first().fill("1000");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(status).toContainText("できました");
  await next();

  // ステップ5: 右を通信費
  await fill(page, ["雑損", 1000], ["通信費", 1000]);
  await expect(status).toContainText("もう一歩");
  await expect(status).not.toContainText("結果の表で何が動くはずか");
  await expect(status).toContainText("よくある思い込み: 原因不明の分も分かった費用と同じ科目にする");
  await fill(page, ["雑損", 1000], ["現金過不足", 1000]);
  await expect(status).toContainText("できました");
  await next();
  await next();
  await fill(page, ["現金過不足", 2000], ["雑益", 2000]);
  await expect(status).toContainText("できました");
  await next();

  // ステップ8: 雑損を収益の箱へ
  const board = work.getByRole("group", { name: "仕分けボード" });
  for (const [chip, box] of [
    ["cash", "asset"],
    ["bank_deposit", "asset"],
    ["communication_expense", "expense"],
    ["miscellaneous_loss", "revenue"],
  ]) {
    await board.locator(`[data-chip="${chip}"]`).click();
    await board.locator(`[data-drop="${box}"] > button`).click();
  }
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(status).toContainText("もう一歩");
  await expect(status).toContainText("よくある思い込み: 足りない分を雑益にする");
});
