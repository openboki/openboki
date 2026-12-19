import { expect, test } from "@playwright/test";

// 商品のpredictで資産の動きを取り違えたとき、誤解の判定が無く汎用文だけが出ていた(Issue #188)。
// 仕入の予想は#980で売上の予想に変わったので、売ったときに「資産は変わらない」と予想する形で見る
test("商品を売って資産が変わらないと予想したら、資産の思い違いに触れた説明を出す", async ({ page }) => {
  const work = page.getByRole("region", { name: "ワークスペース" });
  const next = page.getByRole("button", { name: "次へ →" });
  const post = async (debit: string, credit: string, amount: string) => {
    await work.getByLabel("借方の科目1").fill(debit);
    await work.getByLabel("借方の金額1").fill(amount);
    await work.getByLabel("貸方の科目1").fill(credit);
    await work.getByLabel("貸方の金額1").fill(amount);
    await work.getByRole("button", { name: "記帳する" }).click();
    await expect(page.getByText("できました", { exact: true })).toBeVisible();
  };
  await page.goto("/units/merchandise/three-account-method");
  await next.click();
  await post("仕入", "現金", "30000");
  await next.click();
  await post("仕入", "現金", "20000");
  await next.click();
  await expect(page.getByText("ステップ4 / 7")).toBeVisible();
  const picks: [string, string][] = [["資産", "変わらない"], ["負債", "変わらない"], ["純資産", "増える"], ["収益", "増える"], ["費用", "変わらない"]];
  for (const [element, label] of picks) await work.getByLabel(`${element}の予想`, { exact: true }).selectOption({ label });
  await work.getByRole("button", { name: "予想して記帳する" }).click();
  const status = page.getByRole("status").filter({ hasText: "もう一歩" });
  await expect(status).toBeVisible();
  await expect(status).not.toContainText("予想と実際の動きが違いました");
  await expect(status).toContainText("資産は増えます");
});
