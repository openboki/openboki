import { expect, test } from "@playwright/test";

// Issue #1097: ヴェネツィア式とパチョーリの「利益と損失」が候補とポップオーバーで「● 純資産」と出るのに、
// ステップ6の本文は「損益計算書の子孫」としか言わず、5つの要素の単元で習った「損益計算書は収益と費用の表」と食い違って見えた。
// 運営者の決定(案a): 純資産のまま変えず、whyとステップ6の本文に、帳簿を閉じるときに元手へ移す元手の内訳のページだから純資産に置くと書く
test("利益と損失は純資産のまま、本文とポップオーバーが元手へ移すページだから純資産に置く理由を説明する", async ({ page }) => {
  const guide = page.getByRole("region", { name: "ガイド" });
  const work = page.getByRole("region", { name: "ワークスペース" });
  const next = page.getByRole("button", { name: "次へ →" });
  const done = page.getByRole("status").filter({ hasText: "できました" });
  const fill = async (side: "借方" | "貸方", account: string, amount: number) => {
    await work.getByLabel(`${side}の科目1`).fill(account);
    await work.getByLabel(`${side}の金額1`).fill(String(amount));
  };
  await page.goto("/units/birth-of-double-entry/venetian-method-and-pacioli");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  await next.click();
  await next.click();

  // 候補では元手と同じ純資産の見出しの下に並ぶ(決定どおり要素は変えない)
  await work.getByLabel("借方の科目1").click();
  const candidates = page.getByRole("listbox", { name: "科目の候補" });
  await expect(candidates).toContainText("利益と損失");
  const list = await candidates.innerText();
  const equity = list.indexOf("純資産");
  const pl = list.indexOf("利益と損失");
  const owner = list.indexOf("元手");
  expect(equity >= 0 && pl > equity && pl < owner).toBe(true);
  await page.keyboard.press("Escape");

  await fill("借方", "絹(フランドル航海)", 100);
  await fill("貸方", "ニッコロ", 100);
  await work.getByRole("button", { name: "記帳する" }).click();
  await expect(done).toBeVisible();
  await next.click();
  await next.click();
  await work.getByRole("textbox").first().fill("30");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(done).toBeVisible();
  await next.click();

  // ステップ6の本文が、純資産に置く理由と、損益計算書との関係を5つの要素の単元の説明に合わせて書く
  await expect(guide.getByRole("heading", { name: "利益と損失のページ" })).toBeVisible();
  await expect(guide).toContainText("元手の内訳のページ");
  await expect(guide).toContainText("元手と同じ「純資産」");
  await expect(guide).toContainText("収益と費用");
  await expect(guide).not.toContainText("このページの子孫です");

  await fill("借方", "絹(フランドル航海)", 30);
  await fill("貸方", "利益と損失", 30);
  await work.getByRole("button", { name: "記帳する" }).click();
  await expect(done).toBeVisible();

  // ポップオーバーの説明にも、純資産に置く理由がある
  await page.getByRole("region", { name: "結果" }).getByRole("button", { name: /利益と損失/ }).first().click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("純資産");
  await expect(dialog).toContainText("元手へ移します");
  await expect(dialog).toContainText("元手の内訳のページなので、元手と同じ純資産に置きます");
});
