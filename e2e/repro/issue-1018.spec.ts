import { expect, test } from "@playwright/test";

// Issue #1018: 売れ残りと売上原価のステップ4で、「どちらの科目が左に来るでしょうか」と問う直前の
// 仕入のT勘定図が、売れ残り22,000を仕入の貸方に描いて2本目の仕訳の向きを見せていた
test("ステップ4は記帳前の図に仕入の貸方の売れ残りを見せず、記帳後のステップ5でT勘定図を見せる", async ({ page }) => {
  await page.goto("/units/merchandise/cost-of-goods-sold");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const next = page.getByRole("button", { name: "次へ →" });
  const guide = page.getByRole("region", { name: "ガイド" });
  const work = page.getByRole("region", { name: "ワークスペース" });
  const status = page.getByRole("status").filter({ hasText: /もう一歩|できました/ });
  const post = async (debit: [string, number], credit: [string, number]) => {
    await work.getByLabel("借方の科目1").fill(debit[0]);
    await work.getByLabel("借方の科目1").press("Escape");
    await work.getByLabel("借方の金額1").fill(String(debit[1]));
    await work.getByLabel("貸方の科目1").fill(credit[0]);
    await work.getByLabel("貸方の科目1").press("Escape");
    await work.getByLabel("貸方の金額1").fill(String(credit[1]));
    await work.getByRole("button", { name: "記帳する", exact: true }).click();
  };

  await next.click();
  await page.getByPlaceholder("金額(円)").fill("125000");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(status).toContainText("できました");
  await next.click();
  await post(["仕入", 15000], ["繰越商品", 15000]);
  await expect(status).toContainText("できました");
  await next.click();

  // ステップ4: 問いは出ているが、記帳前に「売れ残り(繰越商品へ)」が仕入の貸方の行として見えない
  await expect(page.getByText(/ステップ4 \//)).toBeVisible();
  await expect(guide).toContainText("どちらの科目が左に来るでしょうか");
  await expect(guide.getByText("売れ残り(繰越商品へ)")).toHaveCount(0);
  await expect(guide.getByRole("img", { name: /仕入のT勘定/ })).toHaveCount(0);

  // ステップ5: 記帳した結果を確かめる図として、仕入のT勘定が出る
  await post(["繰越商品", 22000], ["仕入", 22000]);
  await expect(status).toContainText("できました");
  await next.click();
  await expect(page.getByText(/ステップ5 \//)).toBeVisible();
  await expect(guide.getByText("売れ残り(繰越商品へ)")).toBeVisible();
  await expect(guide).toContainText("残高125,000");
});
