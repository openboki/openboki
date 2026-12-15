import { expect, test } from "@playwright/test";

// Issue #998: 用語「売上原価」「期末商品」の「もっと見る」の例が、ステップ2のcalcの答え125,000と
// ステップ4のpostの正解の仕訳をそのまま書いていて、#846・#845で伏せた答えが用語を1回開くだけで写せた
test("売れ残りと売上原価の用語ポップオーバーが、ステップ2・4の答えを例に書かない", async ({ page }) => {
  await page.goto("/units/merchandise/cost-of-goods-sold");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const guide = page.getByRole("region", { name: "ガイド" });
  const work = page.getByRole("region", { name: "ワークスペース" });
  const next = page.getByRole("button", { name: "次へ →" });
  const openMore = async (name: string) => {
    await guide.getByRole("button", { name, exact: true }).click();
    const pop = page.getByRole("dialog", { name });
    await pop.getByRole("button", { name: "もっと見る" }).click();
    return pop;
  };

  // ステップ1: 売上原価の例にステップ2の答え125,000が無い
  const cogs = await openMore("売上原価");
  await expect(cogs).toContainText("例:");
  await expect(cogs).not.toContainText("125,000");
  await page.keyboard.press("Escape");

  await next.click();
  await page.getByPlaceholder("金額(円)").fill("125000");
  await work.getByRole("button", { name: "確認する" }).click();
  await next.click();
  await work.getByLabel("借方の科目1").fill("仕入");
  await work.getByLabel("借方の科目1").press("Escape");
  await work.getByLabel("借方の金額1").fill("15000");
  await work.getByLabel("貸方の科目1").fill("繰越商品");
  await work.getByLabel("貸方の科目1").press("Escape");
  await work.getByLabel("貸方の金額1").fill("15000");
  await work.getByRole("button", { name: "記帳する", exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  await next.click();

  // ステップ4: 期末商品の例にステップ4の正解の仕訳(向きと金額)が無い
  const ending = await openMore("期末商品");
  await expect(ending).toContainText("例:");
  await expect(ending).not.toContainText("22,000");
  await expect(ending).not.toContainText("左に繰越商品");
});
