import { expect, test } from "@playwright/test";

// Issue #660: 1494年11月に『スンマ』が届いた話のあとで絹を買い、「秋」にフランドルから便りが来て、同じ年の終わりに帳簿を閉じていた。
// 絹の仕入と売却は本が届く前の今年の出来事とし、覚え書きから仕訳帳へ写す場面に書き直す。時代表示は年の暮れの単元全体に合わせる
test("ヴェネツィア式とパチョーリ: 絹の仕入と便りは覚え書きにある今年の出来事で、時代表示と季節が食い違わない", async ({ page }) => {
  await page.goto("/units/birth-of-double-entry/venetian-method-and-pacioli");
  const guide = page.getByRole("region", { name: "ガイド" });
  const result = page.getByRole("region", { name: "結果" });
  const work = page.getByRole("region", { name: "ワークスペース" });
  const next = page.getByRole("button", { name: "次へ →" }).first();

  // 時代表示は11月の1場面ではなく、年の終わりまで続く単元全体の時期
  await expect(page.getByText("ステップ1 /")).toBeVisible();
  await expect(result).toContainText("1494年");
  await expect(result).not.toContainText("11月");
  // 本が届くのは11月のまま。今年の商いが覚え書きにあることを最初に言う
  await expect(guide).toContainText("1494年11月");
  await expect(guide).toContainText("覚え書き");

  await next.click();
  await next.click();
  await expect(page.getByText("ステップ3 /")).toBeVisible();
  // 仕入は本が届いたあとに起きた出来事ではなく、覚え書きから写す
  await expect(guide).toContainText("覚え書き");
  await expect(guide).not.toContainText("買いました");
  await work.getByLabel("借方の科目1").fill("絹(フランドル航海)");
  await work.getByLabel("借方の金額1").fill("100");
  await work.getByLabel("貸方の科目1").fill("ニッコロ");
  await work.getByLabel("貸方の金額1").fill("100");
  await work.getByRole("button", { name: "記帳する" }).click();
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();

  await next.click();
  await expect(page.getByText("ステップ4 /")).toBeVisible();
  // 「秋」の便りは11月より後の出来事として語らず、覚え書きにある過去の行として写す
  await expect(guide).toContainText("覚え書き");
  await expect(guide).not.toContainText("便りが来ました");
  await expect(guide).toContainText("こちらに負う");
});
