import { expect, test, type Page } from "@playwright/test";

// Issue #655: 「小切手で払う」ステップ2〜6で、単元が想定した誤答のうち誤解IDの無いものに「よくある思い込み」が出なかった。
// 考え方の誤りには誤解を付け、引き忘れ(140,000・175,000)は説明文だけを出す
async function post(page: Page, debit: [string, string], credit: [string, string]) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  for (const [side, [account, amount]] of [["借方", debit], ["貸方", credit]] as const) {
    await work.getByLabel(`${side}の科目1`).fill(account);
    await work.getByLabel(`${side}の金額1`).fill(amount);
  }
  await work.getByRole("button", { name: "記帳する" }).click();
}

test("小切手で払うの誤答に誤解の説明が付く", async ({ page }) => {
  await page.goto("/units/cash-and-deposits/checking-account");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const next = page.getByRole("button", { name: "次へ →" });
  const done = page.getByRole("status").filter({ hasText: "できました" });
  const status = page.getByRole("status").filter({ hasText: "もう一歩" });
  const work = page.getByRole("region", { name: "ワークスペース" });
  await next.click();

  // ステップ2: 右を現金
  await post(page, ["当座預金", "200000"], ["現金", "200000"]);
  await expect(status).toContainText("よくある思い込み");
  await expect(status).toContainText("現金と普通預金の取り違え");

  await post(page, ["当座預金", "200000"], ["普通預金", "200000"]);
  await expect(done).toBeVisible();
  await next.click();

  // ステップ3: 負債を「変わらない」
  for (const [name, label] of [["資産", "減る"], ["負債", "変わらない"], ["純資産", "変わらない"], ["収益", "変わらない"], ["費用", "変わらない"]])
    await page.getByLabel(`${name}の予想`, { exact: true }).selectOption({ label });
  await page.getByRole("button", { name: "予想して記帳する" }).click();
  await expect(status).toContainText("小切手を渡しても支払いは済んでいない");
  await next.click();

  // ステップ4: 右を普通預金
  await post(page, ["仕入", "25000"], ["普通預金", "25000"]);
  await expect(status).toContainText("預金はどれも同じ科目");

  await post(page, ["仕入", "25000"], ["当座預金", "25000"]);
  await expect(done).toBeVisible();
  await next.click();

  // ステップ5: 左を売掛金
  await post(page, ["売掛金", "30000"], ["売上", "30000"]);
  await expect(status).toContainText("受け取った小切手は後で受け取る権利");

  await post(page, ["現金", "30000"], ["売上", "30000"]);
  await expect(done).toBeVisible();
  await next.click();

  // ステップ6: 受け取った小切手を当座預金から引いた85,000には誤解が付く。引き忘れの140,000・175,000は説明文だけ
  const input = work.getByRole("textbox").first();
  const confirm = work.getByRole("button", { name: "確認する" });
  await input.fill("85000");
  await confirm.click();
  await expect(status).toContainText("受け取った小切手は預金");

  await input.fill("175000");
  await confirm.click();
  await expect(status).toContainText("予想して記帳した分も当座預金から減っています");
  await expect(status).not.toContainText("よくある思い込み");

  await input.fill("140000");
  await confirm.click();
  await expect(status).toContainText("仕入25,000円も小切手で払いました");
  await expect(status).not.toContainText("よくある思い込み");
});
