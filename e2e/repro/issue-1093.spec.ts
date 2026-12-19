import { expect, test } from "@playwright/test";

// 「定額法」で貸借を逆にしたうえで科目も取り違えると、誤解が付かず汎用文か
// 「5つの要素の動きは合っています」だけが出ていた(Issue #1093、#1084と同じ形)
test("定額法: 貸借逆と科目の取り違えが重なった誤答に誤解の説明が付く", async ({ page }) => {
  await page.goto("/units/depreciation/straight-line");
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
  for (const [d, c] of [["現金", "備品"], ["普通預金", "車両運搬具"], ["現金", "減価償却費"], ["現金", "消耗品費"]]) {
    await post(d, c, 1200000);
    await expectMisconception();
  }
  await post("車両運搬具", "現金", 1200000);
  await expect(feedback).toContainText("できました");
  await next.click();

  await work.getByRole("slider", { name: /耐用年数/ }).fill("6");
  await next.click();
  await work.getByRole("slider", { name: /残存価額/ }).fill("300000");
  await next.click();
  await work.getByPlaceholder(/金額/).fill("100000");
  await work.getByRole("button", { name: "確認する" }).click();
  await next.click();
  for (const [k, v] of [["資産", "減る"], ["負債", "変わらない"], ["純資産", "減る"], ["収益", "変わらない"], ["費用", "増える"]]) {
    await work.getByLabel(`${k}の予想`, { exact: true }).selectOption({ label: v });
  }
  await work.getByRole("button", { name: "予想して記帳する" }).click();
  await next.click();

  await expect(page.getByText("ステップ7 / 9")).toBeVisible();
  for (const [d, c] of [["現金", "減価償却費"], ["未払金", "減価償却費"], ["備品減価償却累計額", "消耗品費"]]) {
    await post(d, c, 50000);
    await expectMisconception();
  }
});
