import { expect, test } from "@playwright/test";

// Issue #747: 時代表示が「1494年の暮れ」に『スンマ』が届いたと言い、すぐ下の本文は「1494年11月」に届いたと書いていた。
// 本が届くのは11月のまま(#660)で、時代表示は届いた出来事ではなく年の暮れまで続く単元全体の場面を言う。
// 「仕訳帳と元帳への写しが残っています」は写し終えたとも読めたので、未着手としか読めない言い方にする
test("ヴェネツィア式とパチョーリ: 時代表示は本が届いた月を言わず、覚え書きの写しは未着手と読める", async ({ page }) => {
  await page.goto("/units/birth-of-double-entry/venetian-method-and-pacioli");
  const guide = page.getByRole("region", { name: "ガイド" });
  const result = page.getByRole("region", { name: "結果" });
  await expect(page.getByText("ステップ1 /")).toBeVisible();
  await expect(guide.getByRole("heading", { name: "印刷された本" })).toBeVisible();

  // 時代表示は年の暮れの場面。本が届いた出来事を暮れに置かない
  await expect(result).toContainText("1494年の暮れ");
  await expect(result).not.toContainText("届いた");
  // 本が届くのは本文どおり11月
  await expect(guide).toContainText("1494年11月");
  // 写しはこれからやる作業
  await expect(guide).not.toContainText("写しが残っています");
  await expect(guide).toContainText("まだ仕訳帳と元帳には写していません");
});
