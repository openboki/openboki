import { expect, test, type Page } from "@playwright/test";

// 「仕入と売上」ステップ4で貸方を繰越商品にすると、説明が「商品を資産として持っていたわけではない」と言い、
// 同じ単元の「売れ残りは決算で資産に移す」と食い違う。帳簿の上で減らせない理由を言うことを固定する
const UNIT = "/units/merchandise/three-account-method";

async function post(page: Page, debit: [string, string], credit: [string, string]) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  await work.getByLabel("借方の科目1").fill(debit[0]);
  await work.getByLabel("借方の金額1").fill(debit[1]);
  await work.getByLabel("貸方の科目1").fill(credit[0]);
  await work.getByLabel("貸方の金額1").fill(credit[1]);
  await work.getByRole("button", { name: "記帳する" }).click();
}

test("売上の貸方を繰越商品にしたときの説明が、商品そのものを資産でないと言わない", async ({ page }) => {
  await page.goto(UNIT);
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const work = page.getByRole("region", { name: "ワークスペース" });
  const done = page.getByRole("status").filter({ hasText: "できました" });
  const next = async () => {
    await page.getByRole("button", { name: "次へ →" }).click();
    const ok = page.getByRole("button", { name: "わかった" });
    if (await ok.count()) await ok.click();
  };

  await next();
  await post(page, ["仕入", "30000"], ["現金", "30000"]);
  await expect(done).toBeVisible();
  await next();
  const pick = { 資産の予想: "減る", 負債の予想: "変わらない", 純資産の予想: "減る", 収益の予想: "変わらない", 費用の予想: "増える" };
  for (const [k, v] of Object.entries(pick)) await work.getByLabel(k, { exact: true }).selectOption({ label: v });
  await work.getByRole("button", { name: "予想して記帳する" }).click();
  await expect(done).toBeVisible();
  await next();

  await post(page, ["現金", "90000"], ["繰越商品", "90000"]);
  const wrong = page.getByRole("status").filter({ hasText: "もう一歩" });
  await expect(wrong).toBeVisible();
  await expect(wrong).not.toContainText("資産として持っていたわけではない");
  await expect(wrong).toContainText("繰越商品");
  await expect(wrong).toContainText("売上");

  await post(page, ["現金", "90000"], ["売上", "90000"]);
  await expect(done).toBeVisible();
});
