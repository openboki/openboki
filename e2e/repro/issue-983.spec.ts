import { expect, test, type Page } from "@playwright/test";

// Issue #983: 多かったとき(現金過不足を右、決算で雑益)はステップ6で本文と仕訳の例を読むだけで、どの課題でも確かめなかった。
// ステップ6は1つ目の仕訳(現金 / 現金過不足)を見本として自動で記帳するobserveにし、
// 雑益への振り替えは新しいステップ7のpostで学習者に書かせる(雑損・左右逆・相手を現金、の誤答には誤解が付く)
const URL = "/units/cash-and-deposits/cash-over-and-short";

async function fill(page: Page, debit: string, credit: string, amount: number) {
  const w = page.getByRole("region", { name: "ワークスペース" });
  await w.getByLabel("借方の科目1").fill(debit);
  await w.getByLabel("借方の金額1").fill(String(amount));
  await w.getByLabel("貸方の科目1").fill(credit);
  await w.getByLabel("貸方の金額1").fill(String(amount));
  await page.keyboard.press("Escape");
  await w.getByRole("button", { name: "記帳する" }).click();
}

async function toStep6(page: Page) {
  const w = page.getByRole("region", { name: "ワークスペース" });
  const done = page.getByRole("status").filter({ hasText: "できました" });
  const next = page.getByRole("button", { name: "次へ →" });
  await page.goto(URL);
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  await next.click();
  await fill(page, "現金過不足", "現金", 3000);
  await expect(done).toBeVisible();
  await next.click();
  await w.getByRole("combobox", { name: "純資産の予想" }).selectOption({ label: "減る" });
  await w.getByRole("combobox", { name: "費用の予想" }).selectOption({ label: "増える" });
  await w.getByRole("button", { name: "予想して記帳する" }).click();
  await expect(done).toBeVisible();
  await next.click();
  await w.getByPlaceholder(/金額/).fill("1000");
  await w.getByRole("button", { name: "確認する" }).click();
  await expect(done).toBeVisible();
  await next.click();
  await fill(page, "雑損", "現金過不足", 1000);
  await expect(done).toBeVisible();
  await next.click();
}

test("ステップ6は超過の仕訳を見本として記帳し、ステップ7で雑益への振り替えを自分で書く(誤答には誤解が付く)", async ({ page }) => {
  test.setTimeout(60_000);
  await toStep6(page);
  const w = page.getByRole("region", { name: "ワークスペース" });
  const guide = page.getByRole("region", { name: "ガイド" });
  const result = page.getByRole("region", { name: "結果" });
  const next = page.getByRole("button", { name: "次へ →" });
  const wrong = page.getByRole("status").filter({ hasText: "もう一歩" });
  const done = page.getByRole("status").filter({ hasText: "できました" });

  // ステップ6: 見本の仕訳は1つだけで、雑益の仕訳は本文に出ない。超過の仕訳は帳簿に記帳され、右の現金過不足が「(仮)」で並ぶ
  await expect(page.getByText("ステップ6 / 9")).toBeVisible();
  await expect(guide).toContainText("切手代とは別の例");
  await expect(guide).not.toContainText("右に雑益2,000と書きます");
  await expect(guide.getByText(/借方合計2,000/)).toHaveCount(1);
  await expect(w.getByLabel("借方の科目1")).toHaveCount(0);
  await expect(result.locator('[data-account="cash"]')).toContainText("299,000");
  await expect(result.locator('[data-element="liability"] [data-account="cash_over_and_short"]')).toContainText("2,000");

  // ステップ7: 本文は雑益の名前も左右も言わない
  await next.click();
  await expect(page.getByText("ステップ7 / 9")).toBeVisible();
  await expect(guide).toContainText("どちらに何を書くか、自分で決めて記帳してみましょう");
  await expect(guide).not.toContainText("雑益");

  // 雑損と書く(不足と超過の取り違え)
  await fill(page, "現金過不足", "雑損", 2000);
  await expect(wrong).toContainText("よくある思い込み: 多かった分を雑損にする");
  await expect(wrong).toContainText("収益の雑益");

  // 左右を逆にする(収益を左で増やそうとした)
  await fill(page, "雑益", "現金過不足", 2000);
  await expect(wrong).toContainText("よくある思い込み: 借方は常に増加");
  await expect(wrong).toContainText("雑益は収益なので、増えるのは右です");

  // 相手を現金にする(振り替えでお金が動くと思っている)
  await fill(page, "現金", "雑益", 2000);
  await expect(wrong).toContainText("よくある思い込み: 雑損・雑益への振り替えでお金が動く");
  await expect(wrong).toContainText("お金は動きません");

  // 正解で現金過不足が消え、雑益が収益に並ぶ
  await fill(page, "現金過不足", "雑益", 2000);
  await expect(done).toContainText("雑益2,000が収益に並びました");
  await expect(done).toContainText("資産 +2,000・収益 +2,000と出るのは");
  // 動いた科目は残高0でも行が残るので、負債の側から消えて資産の側で0になることを見る
  await expect(result.locator('[data-element="liability"] [data-account="cash_over_and_short"]')).toHaveCount(0);
  await expect(result.locator('[data-element="asset"] [data-account="cash_over_and_short"]')).toContainText("0");
  await expect(result.locator('[data-account="miscellaneous_gain"]')).toContainText("2,000");
  await expect(result.locator('[data-account="cash"]')).toContainText("299,000");

  // ステップ8は決算日に初めて分かった差額の記帳(#984で箱分けから置き換えた)
  await next.click();
  await expect(page.getByText("ステップ8 / 9")).toBeVisible();
  await expect(guide).toContainText("決算の日に初めて分かったら");
  await expect(w.getByLabel("借方の科目1")).toBeVisible();
});
