import { expect, test } from "@playwright/test";

// Issue #1066: 貸倒れを見積もるで、唯一の記帳であるステップ7の本文が
// 「左が費用の貸倒引当金繰入、右が貸倒引当金です」と左右を先に書いていて、記帳が本文を写すだけになっていた。
// 単元で最初の仕訳(ステップ3)は見本として左右を残す(運営者の方針決定、#845・#1055と同じ形)
test("ステップ7の本文が記帳の左右を先に言わず、貸借逆には誤解が付き、ステップ3は見本として残る", async ({ page }) => {
  await page.goto("/units/bad-debts/allowance-for-doubtful-accounts");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const next = page.getByRole("button", { name: "次へ →" });
  const guide = page.getByRole("region", { name: "ガイド" });
  const work = page.getByRole("region", { name: "ワークスペース" });
  const status = page.getByRole("status").filter({ hasText: /もう一歩|できました/ });
  const calc = async (v: string) => {
    await work.getByPlaceholder("金額(円)").fill(v);
    await work.getByRole("button", { name: "確認する" }).click();
    await expect(status).toContainText("できました");
  };
  const predict = async (o: Record<string, string>) => {
    for (const [k, v] of Object.entries(o)) await work.getByLabel(k, { exact: true }).selectOption({ label: v });
    await work.getByRole("button", { name: "予想して記帳する" }).click();
    await expect(status).toContainText("できました");
  };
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
  await calc("4000");
  await next.click();

  // ステップ3: 単元で最初の仕訳なので、見本として左右を本文に残す
  await expect(page.getByText(/ステップ3 \//)).toBeVisible();
  await expect(guide).toContainText("費用として左に書きます");
  await predict({ 資産の予想: "減る", 負債の予想: "変わらない", 純資産の予想: "減る", 収益の予想: "変わらない", 費用の予想: "増える" });
  await next.click();
  await calc("196000");
  await next.click();
  await next.click();
  await calc("2000");
  await next.click();

  // ステップ7: 本文は科目の定義と要素の動きで止め、左右と金額を書かない
  await expect(page.getByText(/ステップ7 \//)).toBeVisible();
  await expect(guide).not.toContainText("左が費用の貸倒引当金繰入、右が貸倒引当金です");
  await expect(guide).not.toContainText("2,000円を記帳");
  await expect(guide).toContainText("費用が増えるのは左右のどちら側");

  // 貸借逆には評価勘定の向きの誤解が付く
  await post(["貸倒引当金", 2000], ["貸倒引当金繰入", 2000]);
  await expect(status).toContainText("もう一歩");
  await expect(status).toContainText("左右を入れ替えてみましょう");
  await expect(status).toContainText("よくある思い込み: 貸倒引当金と資産が同じ向きに動く");

  await post(["貸倒引当金繰入", 2000], ["貸倒引当金", 2000]);
  await expect(status).toContainText("できました");
  await expect(status).toContainText("貸倒引当金が6,000になり");
});
