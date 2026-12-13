import { expect, test } from "@playwright/test";

// 小切手で仕入れるステップで借方を「商品」にすると、汎用文だけが出て誤解「仕入は資産」が付かない(小切手で払う ステップ4)
test("小切手での仕入を借方「商品」で書くと、仕入は資産の説明が出る", async ({ page }) => {
  const work = page.getByRole("region", { name: "ワークスペース" });
  const next = () => page.getByRole("button", { name: "次へ →" }).click();
  const post = async (debit: [string, number], credit: [string, number]) => {
    await work.getByLabel("借方の科目1").fill(debit[0]);
    await work.getByLabel("借方の金額1").fill(String(debit[1]));
    await work.getByLabel("貸方の科目1").fill(credit[0]);
    await work.getByLabel("貸方の金額1").fill(String(credit[1]));
    await work.getByRole("button", { name: "記帳する" }).click();
  };

  await page.goto("/units/cash-and-deposits/checking-account");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  await next();
  await post(["当座預金", 200000], ["普通預金", 200000]);
  await next();
  for (const [el, v] of [
    ["資産", "減る"],
    ["負債", "減る"],
    ["純資産", "変わらない"],
    ["収益", "変わらない"],
    ["費用", "変わらない"],
  ]) {
    await work.getByLabel(`${el}の予想`, { exact: true }).selectOption({ label: v });
  }
  await work.getByRole("button", { name: "予想して記帳する" }).click();
  await next();

  // ステップ4: 仕入れた商品を資産と考えて、借方を「商品」(繰越商品)にする
  await post(["商品", 25000], ["当座預金", 25000]);
  const wrong = page.getByRole("status").filter({ hasText: "もう一歩" });
  await expect(wrong).toBeVisible();
  await expect(wrong).toContainText("よくある思い込み: 仕入は資産");
  await expect(wrong).toContainText("三分法では、買ったときは資産にしません");
});
