import { expect, test, type Page } from "@playwright/test";

// 「小切手で払う」で当座預金の代わりに当座借越を書く・振り替えの左右を両方当座預金にすると、
// ステップ8の仕分けでは付く誤解があるのに、ステップ2・4では汎用文だけが出ていた(Issue #733)
async function post(page: Page, debit: [string, number], credit: [string, number]) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  await work.getByLabel("借方の科目1").fill(debit[0]);
  await work.getByLabel("借方の金額1").fill(String(debit[1]));
  await work.getByLabel("貸方の科目1").fill(credit[0]);
  await work.getByLabel("貸方の金額1").fill(String(credit[1]));
  await work.getByRole("button", { name: /記帳する/ }).click();
  return page.getByRole("status").filter({ hasText: /もう一歩|できました/ });
}

test("当座借越と当座預金 / 当座預金の誤答に誤解が付く(小切手で払う ステップ2・4)", async ({ page }) => {
  await page.goto("/units/cash-and-deposits/checking-account");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const next = page.getByRole("button", { name: "次へ →" });
  await next.click();

  await expect(await post(page, ["当座預金", 200000], ["当座預金", 200000])).toContainText("よくある思い込み: 預金はどれも同じ科目");
  await expect(await post(page, ["当座借越", 200000], ["普通預金", 200000])).toContainText("よくある思い込み: 当座借越も預金の仲間");

  await expect(await post(page, ["当座預金", 200000], ["普通預金", 200000])).toContainText("できました");
  await next.click();
  for (const [el, v] of [["資産", "減る"], ["負債", "減る"], ["純資産", "変わらない"], ["収益", "変わらない"], ["費用", "変わらない"]]) {
    await page.getByRole("combobox", { name: `${el}の予想`, exact: true }).selectOption({ label: v });
  }
  await page.getByRole("button", { name: /予想して記帳する/ }).click();
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  await next.click();

  await expect(await post(page, ["仕入", 25000], ["当座借越", 25000])).toContainText("よくある思い込み: 当座借越も預金の仲間");
});
