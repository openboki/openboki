import { expect, test } from "@playwright/test";

// 「掛けで売る、掛けで買う」で貸借を逆にしたうえで科目も取り違えると、誤解が付かなかった(Issue #1084)
test("貸借逆と科目の取り違えが重なった誤答に誤解の説明が付く", async ({ page }) => {
  await page.goto("/units/merchandise/credit-transactions");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const next = page.getByRole("button", { name: "次へ →" });
  const work = page.getByRole("region", { name: "ワークスペース" });
  const feedback = page.getByRole("status").filter({ hasText: /もう一歩|できました/ });
  const post = async (d: string, c: string, a: number) => {
    await work.getByLabel("借方の科目1").fill(d);
    await work.getByLabel("借方の金額1").fill(String(a));
    await work.getByLabel("貸方の科目1").fill(c);
    await work.getByLabel("貸方の金額1").fill(String(a));
    await work.getByRole("button", { name: "記帳する" }).click();
  };
  const expectMisconception = async () => {
    await expect(feedback).toContainText("もう一歩");
    await expect(feedback).toContainText("よくある思い込み");
    await expect(feedback).toContainText("向きと科目の2つが違います");
    await expect(feedback).not.toContainText("5つの要素の動きは合っています");
  };

  await next.click();
  await post("借入金", "仕入", 40000);
  await expectMisconception();
  await post("仕入", "買掛金", 40000);
  await expect(feedback).toContainText("できました");
  await next.click();

  for (const [k, v] of [["資産", "増える"], ["負債", "変わらない"], ["純資産", "増える"], ["収益", "増える"], ["費用", "変わらない"]]) {
    await work.getByLabel(`${k}の予想`, { exact: true }).selectOption({ label: v });
  }
  await work.getByRole("button", { name: "予想して記帳する" }).click();
  await next.click();
  await work.getByRole("textbox").first().fill("40000");
  await work.getByRole("button", { name: "確認する" }).click();
  await next.click();

  await post("売掛金", "現金", 60000);
  await expectMisconception();
  await post("普通預金", "売掛金", 60000);
  await expect(feedback).toContainText("できました");
  await next.click();

  await post("現金", "借入金", 40000);
  await expectMisconception();
  // 貸方だけを見る分岐より先に複合パターンが当たり、「右は現金です」だけで終わらない
  await post("現金", "仕入", 40000);
  await expectMisconception();
});
