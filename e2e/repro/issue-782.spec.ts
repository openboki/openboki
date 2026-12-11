import { expect, test, type Page } from "@playwright/test";

// 「貸倒れを見積もる」ステップ7で右を現金・普通預金にすると、実際の貸倒れ向けの誤解が付いて
// 「減るのは売掛金」と案内され、同じステップの「売掛金は減らしません」と食い違う
const UNIT = "/units/bad-debts/allowance-for-doubtful-accounts";

async function post(page: Page, debit: [string, string], credit: [string, string]) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  await work.getByLabel("借方の科目1").fill(debit[0]);
  await work.getByLabel("借方の金額1").fill(debit[1]);
  await work.getByLabel("貸方の科目1").fill(credit[0]);
  await work.getByLabel("貸方の金額1").fill(credit[1]);
  await work.getByRole("button", { name: "記帳する" }).click();
}

test("見積もりの記帳で右を現金・普通預金にしたときの説明が、売掛金を減らすよう言わない", async ({ page }) => {
  await page.goto(UNIT);
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const work = page.getByRole("region", { name: "ワークスペース" });
  const done = page.getByRole("status").filter({ hasText: "できました" });
  const next = async () => {
    await page.getByRole("button", { name: "次へ →" }).click();
    const ok = page.getByRole("button", { name: "わかった" });
    if (await ok.count()) await ok.click();
  };
  const calc = async (v: string) => {
    await work.getByPlaceholder(/金額/).fill(v);
    await work.getByRole("button", { name: "確認する" }).click();
    await expect(done).toBeVisible();
  };

  await next();
  await calc("4000");
  await next();
  const pick = { 資産の予想: "減る", 負債の予想: "変わらない", 純資産の予想: "減る", 収益の予想: "変わらない", 費用の予想: "増える" };
  for (const [k, v] of Object.entries(pick)) await work.getByLabel(k, { exact: true }).selectOption({ label: v });
  await work.getByRole("button", { name: "予想して記帳する" }).click();
  await expect(done).toBeVisible();
  await next();
  await calc("196000");
  await next();
  await next();
  await calc("2000");
  await next();
  await expect(page.getByText("ステップ7 / 10")).toBeVisible();

  const wrong = page.getByRole("status").filter({ hasText: "もう一歩" });
  for (const account of ["現金", "普通預金"]) {
    await post(page, ["貸倒引当金繰入", "2000"], [account, "2000"]);
    await expect(wrong).toBeVisible();
    await expect(wrong).toContainText("お金は動きません");
    await expect(wrong).toContainText("見積もりでお金が出ていく");
    await expect(wrong).not.toContainText("減るのは売掛金");
    await expect(wrong).not.toContainText("貸倒れでお金が出ていく");
  }

  await post(page, ["貸倒引当金繰入", "2000"], ["貸倒引当金", "2000"]);
  await expect(done).toBeVisible();
});
