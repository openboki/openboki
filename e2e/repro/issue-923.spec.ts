import { expect, test } from "@playwright/test";

// Issue #923: 貸倒れを見積もるのステップ7(差額補充法で足りない2,000を足す)で、足りない年に戻す形の「貸倒引当金 / 貸倒引当金戻入」、
// 「貸倒引当金繰入 / 貸倒引当金戻入」、右を減価償却累計額にした仕訳、去年の残高4,000を積む仕訳に説明が付かず、汎用文だけが出た
test("ステップ7で戻入・減価償却累計額・去年の残高を書くと、向きと科目を言い分ける説明が付く", async ({ page }) => {
  await page.goto("/units/bad-debts/allowance-for-doubtful-accounts");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const next = page.getByRole("button", { name: "次へ →" });
  const work = page.getByRole("region", { name: "ワークスペース" });
  const status = page.getByRole("status").filter({ hasText: /もう一歩|できました/ });
  const calc = async (v: string) => {
    await work.getByPlaceholder("金額(円)").fill(v);
    await work.getByRole("button", { name: "確認する" }).click();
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
  for (const [k, v] of Object.entries({ 資産の予想: "減る", 負債の予想: "変わらない", 純資産の予想: "減る", 収益の予想: "変わらない", 費用の予想: "増える" }))
    await work.getByLabel(k, { exact: true }).selectOption({ label: v });
  await work.getByRole("button", { name: "予想して記帳する" }).click();
  await expect(status).toContainText("できました");
  await next.click();
  await calc("196000");
  await next.click();
  await next.click();
  await calc("2000");
  await next.click();
  await expect(page.getByText(/ステップ7 \//)).toBeVisible();

  // 足りない年に戻す形: 残高と見積額の大小を取り違えた誤解
  await post(["貸倒引当金", 2000], ["貸倒引当金戻入", 2000]);
  await expect(status).toContainText("もう一歩");
  await expect(status).toContainText("残高4,000は見積額6,000に足りない");
  await expect(status).toContainText("よくある思い込み: 足す年に戻入を書く");
  await expect(status).not.toContainText("結果の表で何が動くはずか");

  // 左は合っていて右だけ戻入: 同じ誤解で、右は貸倒引当金だと言う
  await post(["貸倒引当金繰入", 2000], ["貸倒引当金戻入", 2000]);
  await expect(status).toContainText("右は貸倒引当金です");
  await expect(status).toContainText("よくある思い込み: 足す年に戻入を書く");

  // 右を減価償却累計額にする: 2つの評価勘定を言い分ける(誤解は付けない)
  await post(["貸倒引当金繰入", 2000], ["減価償却累計額", 2000]);
  await expect(status).toContainText("売掛金から差し引く分は貸倒引当金");
  await expect(status).not.toContainText("使っている科目を見直しましょう");
  await expect(status).not.toContainText("よくある思い込み");

  // 去年の残高と同じ4,000を積む
  await post(["貸倒引当金繰入", 4000], ["貸倒引当金", 4000]);
  await expect(status).toContainText("4,000は去年積んだ残高です");
  await expect(status).not.toContainText("金額をもう一度確かめましょう");

  await post(["貸倒引当金繰入", 2000], ["貸倒引当金", 2000]);
  await expect(status).toContainText("できました");
});
