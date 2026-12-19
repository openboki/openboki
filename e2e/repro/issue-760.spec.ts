import { expect, test } from "@playwright/test";

// 「仕入と売上」ステップ6の仕分けで、ステップ4と同じ取り違え(売上を負債)をしても誤解が付かなかった
test("仕分けで売上を負債に入れた誤答に誤解の説明が付く", async ({ page }) => {
  await page.goto("/units/merchandise/three-account-method");
  const next = page.getByRole("button", { name: "次へ →" });
  const work = page.getByRole("region", { name: "ワークスペース" });
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  await next.click();
  const post = async (dr: string, cr: string, amount: string) => {
    await work.getByLabel("借方の科目1").fill(dr);
    await work.getByLabel("借方の金額1").fill(amount);
    await work.getByLabel("貸方の科目1").fill(cr);
    await work.getByLabel("貸方の金額1").fill(amount);
    await work.getByRole("button", { name: "記帳する" }).click();
  };
  await post("仕入", "現金", "30000");
  await next.click();
  await post("仕入", "現金", "20000");
  await next.click();
  for (const [k, v] of Object.entries({ 資産: "増える", 負債: "変わらない", 純資産: "増える", 収益: "増える", 費用: "変わらない" })) {
    await work.getByRole("combobox", { name: `${k}の予想`, exact: true }).selectOption({ label: v });
  }
  await work.getByRole("button", { name: "予想して記帳する" }).click();
  await next.click();
  await work.getByPlaceholder(/金額/).fill("40000");
  await work.getByRole("button", { name: "確認する" }).click();
  await next.click();

  const board = work.getByRole("group", { name: "仕分けボード" });
  for (const [a, b] of Object.entries({ 仕入: "費用", 売上: "負債", 備品: "資産", 現金: "資産" })) {
    await board.getByRole("button", { name: new RegExp(`^${a}`) }).first().click();
    await board.getByRole("button", { name: `${b} ← ここに入れる`, exact: true }).click();
  }
  await work.getByRole("button", { name: "確認する" }).click();
  const status = page.getByRole("status").filter({ hasText: "もう一歩" });
  await expect(status).toContainText("売上は収益です");
  await expect(status).toContainText("売上の代金を元手や借入金と書く");
});
