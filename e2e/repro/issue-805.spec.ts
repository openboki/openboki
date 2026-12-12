import { expect, test } from "@playwright/test";

// Issue #805: 「減価償却とは何か」のステップ4に新しい語が4つ、ステップ5に6つ並び、
// 初めての減価償却の仕訳と総称・評価勘定の説明が同じステップに重なっていた。
// 1ステップで初めて出る語(ガイドの用語リンク)は3つまでに抑える
test("減価償却とは何か ステップ4・5の新しい用語リンクがそれぞれ3つ以下", async ({ page }) => {
  await page.goto("/units/depreciation/what-is-depreciation");
  const skip = page.getByRole("button", { name: "今はしない" });
  if (await skip.isVisible().catch(() => false)) await skip.click();
  const next = () => page.getByRole("button", { name: "次へ →" }).click();
  await next();
  for (const [k, v] of Object.entries({ 資産: "減る", 負債: "変わらない", 純資産: "減る", 収益: "変わらない", 費用: "増える" }))
    await page.getByLabel(`${k}の予想`, { exact: true }).selectOption({ label: v });
  await page.getByRole("button", { name: "予想して記帳する" }).click();
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  await next();
  await page.getByRole("region", { name: "ワークスペース" }).getByPlaceholder(/金額/).fill("-260000");
  await page.getByRole("button", { name: "確認する" }).click();
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();

  // 前の単元までに出ている語は数えない
  const known = new Set(["勘定科目"]);
  const newTerms = async () =>
    (await page.getByRole("region", { name: "ガイド" }).locator("button").allInnerTexts()).filter(
      (t) => !/ヒント|円$/.test(t) && !known.has(t),
    );

  await next();
  await expect(page.getByRole("heading", { name: "使う年数に分ける" })).toBeVisible();
  expect(await newTerms()).toHaveLength(3);
  // 発生主義はこの単元では使わず、「期中の売却」で導入する
  expect(await newTerms()).not.toContain("発生主義");

  await next();
  await expect(page.getByRole("heading", { name: "減価償却を記帳する" })).toBeVisible();
  const step5 = await newTerms();
  expect(step5.length).toBeLessThanOrEqual(3);
  // 仕訳に使う2科目と書き方の名前に絞り、総称・評価勘定・建物の例は次のステップへ
  expect(step5).toEqual(expect.arrayContaining(["減価償却費", "備品減価償却累計額", "間接法"]));
  // 備品を直接減らさない理由を、仕訳を書く前に読める
  await expect(page.getByRole("region", { name: "ガイド" })).toContainText("元がいくらだったかが表から消えて");
});
