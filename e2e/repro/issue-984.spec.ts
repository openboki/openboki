import { expect, test, type Page } from "@playwright/test";

// Issue #984: 決算の日に初めて分かった差額は現金過不足を通さず直接雑損にする、という規則が課題の無いふりかえりで初めて出て、
// 確かめる場面が無かった。ステップ8の箱分けを、この取引を記帳するpostに置き換えた(預ける誤答には誤解が付く)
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

async function toStep8(page: Page) {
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
  await next.click();
  await fill(page, "現金過不足", "雑益", 2000);
  await expect(done).toBeVisible();
  await next.click();
}

test("ステップ8は決算日に初めて分かった差額を直接雑損にする記帳で、現金過不足に預けると誤解が付く", async ({ page }) => {
  test.setTimeout(60_000);
  await toStep8(page);
  const w = page.getByRole("region", { name: "ワークスペース" });
  const guide = page.getByRole("region", { name: "ガイド" });
  const result = page.getByRole("region", { name: "結果" });
  const next = page.getByRole("button", { name: "次へ →" });
  const wrong = page.getByRole("status").filter({ hasText: "もう一歩" });
  const done = page.getByRole("status").filter({ hasText: "できました" });

  // ステップ8: 箱分けではなく記帳。本文は答えの科目と左右を言わない
  await expect(page.getByText("ステップ8 / 9")).toBeVisible();
  await expect(guide).toContainText("決算の日に初めて分かったら");
  await expect(guide).not.toContainText("左に雑損");
  await expect(w.getByRole("group", { name: "仕分けボード" })).toHaveCount(0);

  // 期中と同じように現金過不足に預ける
  await fill(page, "現金過不足", "現金", 500);
  await expect(wrong).toContainText("よくある思い込み: 決算日に分かった差額も預ける");
  await expect(wrong).toContainText("預ける理由がありません");

  // 預けていないのに振り替えの形で書く
  await fill(page, "雑損", "現金過不足", 500);
  await expect(wrong).toContainText("よくある思い込み: 決算日に分かった差額も預ける");
  await expect(wrong).toContainText("消すものがありません");

  // 正解で現金が減り、雑損が増える。現金過不足は動かない
  await fill(page, "雑損", "現金", 500);
  await expect(done).toContainText("現金過不足を通さず");
  await expect(result.locator('[data-account="cash"]')).toContainText("298,500");
  await expect(result.locator('[data-account="miscellaneous_loss"]')).toContainText("1,500");

  // ふりかえりには規則の文が残る
  await next.click();
  await expect(page.getByText("ステップ9 / 9")).toBeVisible();
  await expect(guide).toContainText("ふりかえり");
  await expect(guide).toContainText("現金過不足を通さず直接、左に雑損、右に現金と書きます");
});
