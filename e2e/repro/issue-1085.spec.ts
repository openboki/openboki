import { expect, test } from "@playwright/test";

// Issue #1085: 用語「貸倒れ」の説明が「その分を貸倒損失という費用にする」と言い切り、
// 単元「貸倒れを見積もる」の「貸倒損失ではなく貸倒引当金を使って売掛金を消します」と食い違っていた
test("用語「貸倒れ」の説明が、貸倒引当金を取り崩す場合を言い切りで否定しない", async ({ page }) => {
  await page.goto("/glossary#bad_debt");
  const entry = page.locator("#bad_debt");
  await expect(entry).toContainText("貸倒損失");
  // 引当金を積んであるときは貸倒引当金を使う、という断りがあること
  await expect(entry).toContainText("貸倒引当金");
});
