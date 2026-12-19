import { expect, test } from "@playwright/test";

// Issue #909: 貸したお金、借りたお金で、元本の回収(ステップ6)の本文が「左に普通預金、右に貸付金です」と先に書き、
// 元本か利息か、貸付金か借入金かを学習者が自分で決める場面が無かった。
// 単元で最初の記帳(ステップ2)は見本として左右を本文に残し、2つ目以降は左右をヒントへ移す
test("ステップ6の本文が左右を先に言わず、借入金を動かす誤りと利息を混ぜる誤りに誤解が付く", async ({ page }) => {
  await page.goto("/units/receivables-and-payables/loans");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const next = page.getByRole("button", { name: "次へ →" });
  const guide = page.getByRole("region", { name: "ガイド" });
  const work = page.getByRole("region", { name: "ワークスペース" });
  const status = page.getByRole("status").filter({ hasText: /もう一歩|できました/ });
  const set = async (label: string, value: string) => {
    await work.getByLabel(label).fill(value);
    await work.getByLabel(label).press("Escape");
  };
  const post = async (debit: [string, number], credit: [string, number]) => {
    await set("借方の科目1", debit[0]);
    await set("借方の金額1", String(debit[1]));
    await set("貸方の科目1", credit[0]);
    await set("貸方の金額1", String(credit[1]));
    await work.getByRole("button", { name: "記帳する", exact: true }).click();
  };

  // ステップ2: 単元で最初の記帳なので、見本として左右が本文に残る
  await next.click();
  await expect(page.getByText(/ステップ2 \//)).toBeVisible();
  await expect(guide).toContainText("左に貸付金、右に普通預金です");
  await post(["貸付金", 100000], ["普通預金", 100000]);
  await expect(status).toContainText("できました");
  await next.click();

  // ステップ3: 利息の受け取りの予想
  for (const [k, v] of [
    ["資産", "増える"],
    ["負債", "変わらない"],
    ["純資産", "増える"],
    ["収益", "増える"],
    ["費用", "変わらない"],
  ])
    await work.getByLabel(`${k}の予想`, { exact: true }).selectOption({ label: v });
  await work.getByRole("button", { name: "予想して記帳する" }).click();
  await expect(status).toContainText("できました");
  await next.click();

  // ステップ4: 原理「借入金そのものは減りません」は残し、左右は本文に書かない
  await expect(page.getByText(/ステップ4 \//)).toBeVisible();
  await expect(guide).toContainText("借入金そのものは減りません");
  await expect(guide).not.toContainText("左に支払利息");
  await post(["支払利息", 3000], ["普通預金", 3000]);
  await expect(status).toContainText("できました");
  await next.click();

  // ステップ5: 利息の計算
  await page.getByPlaceholder("金額(円)").fill("1500");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(status).toContainText("できました");
  await next.click();

  // ステップ6: 本文は「権利が普通預金に戻った」で止め、答えの左右を書かない
  await expect(page.getByText(/ステップ6 \//)).toBeVisible();
  await expect(guide).not.toContainText("左に普通預金、右に貸付金です");
  await expect(guide).toContainText("収益にはなりません");

  // 借入金を動かすと、貸付金と借入金の取り違えが付く
  await post(["普通預金", 100000], ["借入金", 100000]);
  await expect(status).toContainText("もう一歩");
  await expect(status).toContainText("よくある思い込み: 貸付金と借入金の取り違え");

  // 入金を元本と利息に分けると、元本の返済に利息を足す誤解が付く
  await set("貸方の科目1", "貸付金");
  await set("貸方の金額1", "98000");
  await work.getByRole("button", { name: "行を追加" }).nth(1).click();
  await set("貸方の科目2", "受取利息");
  await set("貸方の金額2", "2000");
  await work.getByRole("button", { name: "記帳する", exact: true }).click();
  await expect(status).toContainText("もう一歩");
  await expect(status).toContainText("よくある思い込み: 元本の返済に利息を足す");

  // 正解: 普通預金 / 貸付金
  await set("貸方の金額1", "100000");
  await set("貸方の科目2", "");
  await set("貸方の金額2", "");
  await work.getByRole("button", { name: "記帳する", exact: true }).click();
  await expect(status).toContainText("できました");
  await expect(status).toContainText("利息の2,000円だけが");
  await next.click();
  await expect(page.getByText(/ステップ7 \//)).toBeVisible();
});
