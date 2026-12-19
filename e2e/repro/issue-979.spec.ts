import { expect, test } from "@playwright/test";

// Issue #979: 仕入と売上の記帳2つ(ステップ2・4)で、本文が科目と左右を先に書き、
// 「売ったときに仕入を減らさない」を学習者が一度も自分で決めなかった。
// ステップ2は単元で最初の記帳なので見本として残し、ステップ4の本文から
// 「「売上」を右に書くだけです」を外して、左右はヒントへ移す(#845と同じ方針)
test("ステップ4の本文が売上を右と先に言わず、仕入を減らす誤答に用意した誤解が付く", async ({ page }) => {
  await page.goto("/units/merchandise/three-account-method");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const next = page.getByRole("button", { name: "次へ →" });
  const guide = page.getByRole("region", { name: "ガイド" });
  const work = page.getByRole("region", { name: "ワークスペース" });
  const status = page.getByRole("status").filter({ hasText: /もう一歩|できました/ });
  const post = async (debit: string, credit: string, amount: number) => {
    await work.getByLabel("借方の科目1").fill(debit);
    await work.getByLabel("借方の科目1").press("Escape");
    await work.getByLabel("借方の金額1").fill(String(amount));
    await work.getByLabel("貸方の科目1").fill(credit);
    await work.getByLabel("貸方の科目1").press("Escape");
    await work.getByLabel("貸方の金額1").fill(String(amount));
    await work.getByRole("button", { name: "記帳する", exact: true }).click();
  };

  // ステップ2: 単元で最初の記帳なので、本文に「仕入」を左に書く見本を残す
  await next.click();
  await expect(page.getByText(/ステップ2 \//)).toBeVisible();
  await expect(guide).toContainText("「仕入」という勘定科目を左に書きます");
  await post("仕入", "現金", 30000);
  await expect(status).toContainText("できました");
  await next.click();

  // ステップ3: 焼き菓子の仕入の記帳(#980で予想から記帳に変わった)。本文は科目と左右を先に言わない
  await expect(page.getByText(/ステップ3 \//)).toBeVisible();
  await expect(guide).not.toContainText("仕入を左に");
  await post("仕入", "現金", 20000);
  await expect(status).toContainText("できました");
  await next.click();

  // ステップ4: 売上の予想(#980で記帳から予想に変わった)。仕入を減らさないことを本文が先に言わない。ヒントには残す
  await expect(page.getByText(/ステップ4 \//)).toBeVisible();
  await work.getByRole("button", { name: "わかった" }).click({ timeout: 3000 }).catch(() => {});
  await expect(guide).not.toContainText("「売上」を右に書くだけです");
  await expect(guide).not.toContainText("仕入を減らしたりはしません");
  await expect(guide).not.toContainText("仕入は動かしません");
  await expect(guide).toContainText("仕入を減らす必要はあるでしょうか");
  for (const [k, v] of [["資産", "増える"], ["負債", "変わらない"], ["純資産", "増える"], ["収益", "増える"], ["費用", "減る"]]) {
    await work.getByLabel(`${k}の予想`, { exact: true }).selectOption({ label: v });
  }
  await work.getByRole("button", { name: "予想して記帳する" }).click();
  await expect(status).toContainText("もう一歩");
  await expect(status).toContainText("よくある思い込み: 仕入は資産");
  await guide.getByRole("button", { name: "ヒントを見る" }).click();
  await expect(guide).toContainText("仕入は動かしません");
});
