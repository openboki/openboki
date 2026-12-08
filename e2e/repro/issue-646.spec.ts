import { expect, test, type Page } from "@playwright/test";

// Issue #646: 「掛けで売る、掛けで買う」の回収・支払いで付く誤解の「見方」が、3級パスでこの単元より後に習う
// 未収入金・当座預金で説明していた。預金の種類を取り違えた誤解の「見方」も、口座間の振り替えの場面に限られていた
type Line = [string, string];

async function post(page: Page, debit: Line[], credit: Line[]) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  for (const [side, lines] of [["借方", debit], ["貸方", credit]] as const) {
    for (let i = 0; i < lines.length; i++) {
      await work.getByLabel(`${side}の科目${i + 1}`).fill(lines[i][0]);
      await work.getByLabel(`${side}の金額${i + 1}`).fill(lines[i][1]);
    }
  }
  await work.getByRole("button", { name: "記帳する" }).click();
}

test("回収・支払いの誤解の説明が、この単元より後で習う科目を使わない", async ({ page }) => {
  await page.goto("/units/merchandise/credit-transactions");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const next = page.getByRole("button", { name: "次へ →" });
  const done = page.getByRole("status").filter({ hasText: "できました" });
  const status = page.getByRole("status").filter({ hasText: "もう一歩" });
  const work = page.getByRole("region", { name: "ワークスペース" });

  await next.click();
  await post(page, [["仕入", "40000"]], [["買掛金", "40000"]]);
  await expect(done).toBeVisible();
  await next.click();
  for (const [k, v] of Object.entries({ 資産: "増える", 負債: "変わらない", 純資産: "増える", 収益: "増える", 費用: "変わらない" }))
    await work.getByLabel(`${k}の予想`, { exact: true }).selectOption({ label: v });
  await work.getByRole("button", { name: "予想して記帳する" }).click();
  await expect(done).toBeVisible();
  await next.click();
  await work.getByRole("textbox").first().fill("40000");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(done).toBeVisible();

  // ステップ5: 回収で売上をもう一度書く
  await next.click();
  await post(page, [["普通預金", "60000"]], [["売上", "60000"]]);
  await expect(status).toContainText("回収のときにもう一度売上");
  await expect(status).not.toContainText("未収入金");

  // ステップ5: 振り込まれた先を当座預金と書く。口座間の振り替えではないので、振り替えの手順で説明しない
  await post(page, [["当座預金", "60000"]], [["売掛金", "60000"]]);
  await expect(status).toContainText("預金はどれも同じ科目");
  await expect(status).not.toContainText("普通預金から当座預金へ移したら");

  await post(page, [["普通預金", "60000"]], [["売掛金", "60000"]]);
  await expect(done).toBeVisible();

  // ステップ6: 支払いで仕入をもう一度書く
  await next.click();
  await post(page, [["仕入", "40000"]], [["現金", "40000"]]);
  await expect(status).toContainText("支払いのときにもう一度仕入");
  await expect(status).not.toContainText("当座預金");
});
