import { expect, test } from "@playwright/test";

// Issue #1067: 貸倒れを見積もるのステップ9で、本文と問題文が見積額3,000・多すぎる3,000・左右・戻入の方向を先に書き、
// 課題は予想だけで、残高と見積額を比べて繰入か戻入かを学習者が決める場面が無かった。
// 残高と見積額だけを渡す記帳の課題に変え、方向を誤った繰入3,000には誤解を付ける(運営者の方針決定、案1)
test("ステップ9は残高と見積額だけを渡し、学習者が戻入3,000を自分で決めて記帳する", async ({ page }) => {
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
  await predict({ 資産の予想: "減る", 負債の予想: "変わらない", 純資産の予想: "減る", 収益の予想: "変わらない", 費用の予想: "増える" });
  await next.click();
  await calc("196000");
  await next.click();
  await next.click();
  await calc("2000");
  await next.click();
  await post(["貸倒引当金繰入", 2000], ["貸倒引当金", 2000]);
  await expect(status).toContainText("できました");
  await next.click();
  await next.click();

  // 本文と問題文は残高6,000と「150,000円の2%」だけを渡し、多すぎる額と戻す方向を言わない
  await expect(page.getByText(/ステップ9 \//)).toBeVisible();
  await expect(guide).not.toContainText("今度は3,000円多すぎます");
  await expect(guide).not.toContainText("多すぎる3,000円を戻し入れた");
  await expect(guide).toContainText("今年は足すのでしょうか、戻すのでしょうか");
  await expect(guide).toContainText("差額補充法で処理する");

  // 前の年と同じ向きで繰入3,000を積むと、残高と見積額を比べていない誤解が付く
  await post(["貸倒引当金繰入", 3000], ["貸倒引当金", 3000]);
  await expect(status).toContainText("もう一歩");
  await expect(status).toContainText("残高のほうが多くありませんか");
  await expect(status).toContainText("よくある思い込み: 残高が多くても繰入で積む");

  await post(["貸倒引当金", 3000], ["貸倒引当金戻入", 3000]);
  await expect(status).toContainText("できました");
  await expect(status).toContainText("足りなければ足し、多ければ戻す");
});
