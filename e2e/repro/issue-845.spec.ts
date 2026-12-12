import { expect, test } from "@playwright/test";

// Issue #845: 売れ残りと売上原価で、決算の2本の仕訳の左右を学習者が一度も自分で決めなかった。
// ステップ3の本文が「左に仕入、右に繰越商品です」と先に書き、ステップ4の2本目は予想の課題で仕訳が用意されていた
test("ステップ3の本文が左右を先に言わず、ステップ4で2本目を自分で記帳し、貸借逆には誤解が付く", async ({ page }) => {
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

  // ステップ3: 本文は要素の動きで止め、答えの左右を書かない
  await expect(page.getByText(/ステップ3 \//)).toBeVisible();
  await expect(guide).not.toContainText("左に仕入、右に繰越商品です");
  await expect(guide).toContainText("資産が減るのは");
  await post(["仕入", 15000], ["繰越商品", 15000]);
  await expect(status).toContainText("できました");
  await next.click();

  // ステップ4: 予想ではなく記帳の課題。貸借逆には足し引きの取り違えが付く
  await expect(page.getByText(/ステップ4 \//)).toBeVisible();
  await expect(work.getByLabel("資産の予想", { exact: true })).toHaveCount(0);
  await expect(guide).not.toContainText("左に繰越商品22,000、右に仕入22,000");
  await post(["仕入", 22000], ["繰越商品", 22000]);
  await expect(status).toContainText("もう一歩");
  await expect(status).toContainText("期首の商品を仕入に入れるときの向き");
  await expect(status).toContainText("よくある思い込み: 期首の商品と売れ残りの足し引きを取り違える");

  await post(["繰越商品", 22000], ["仕入", 22000]);
  await expect(status).toContainText("できました");
  await expect(status).toContainText("しーくり、くりしー");
  await next.click();
  await expect(page.getByText(/ステップ5 \//)).toBeVisible();
});
