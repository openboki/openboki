import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

// Issue #1212: 「先に払った費用、まだ払っていない費用」の最後の課題が、直前の本文が箱を言い終えた6項目の箱分けで、
// 前払金・未払金との見分けを学習者が本文に無い場面で使わずに終わっていた。
// 本文にも前のステップにも無い「レジの代金を来月払う」記帳(備品 / 未払金)に置き換えた
const UNIT_ID = "closing-adjustments/prepaid-and-accrued-expenses";

test("先に払った費用、まだ払っていない費用 の最後の課題は箱分けではなく記帳で、本文が4科目の例を列挙しない", () => {
  const units = JSON.parse(readFileSync(".velite/units.json", "utf8"));
  const unit = units.find((u: { id: string }) => u.id === UNIT_ID);
  expect(unit.steps.some((s: { task?: { type: string } }) => s.task?.type === "classify")).toBe(false);
  const step = unit.steps[7];
  expect(step.task.type).toBe("post");
  expect(step.narrative).not.toMatch(/保険・家賃・利息・給料のように/);
  expect(step.narrative).not.toMatch(/手付金|冷蔵庫/);
});

async function fill(page: Page, debit: [string, number], credit: [string, number]) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  await work.getByLabel("借方の科目1").fill(debit[0]);
  await work.getByLabel("借方の金額1").fill(String(debit[1]));
  await work.getByLabel("貸方の科目1").fill(credit[0]);
  await work.getByLabel("貸方の金額1").fill(String(credit[1]));
  await work.getByRole("button", { name: "記帳する" }).click();
}

test("ステップ8でレジの代金を未払費用と書くと取り違えの説明が出て、未払金で記帳すると貸借対照表に未払金が並ぶ", async ({ page }) => {
  const work = page.getByRole("region", { name: "ワークスペース" });
  const next = page.getByRole("button", { name: "次へ →" });
  const ok = page.getByText("できました", { exact: true });
  const amount = async (v: string) => {
    await page.getByPlaceholder(/金額/).fill(v);
    await page.getByRole("button", { name: "確認する" }).click();
    await expect(ok).toBeVisible();
    await next.click();
  };
  await page.goto(`/units/${UNIT_ID}`);
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  await next.click();
  await amount("80000");
  for (const [el, v] of [["資産", "増える"], ["負債", "変わらない"], ["純資産", "増える"], ["収益", "変わらない"], ["費用", "減る"]]) {
    await work.getByLabel(`${el}の予想`, { exact: true }).selectOption({ label: v });
  }
  await work.getByRole("button", { name: "予想して記帳する" }).click();
  await expect(ok).toBeVisible();
  await next.click();
  await fill(page, ["前払費用", 50000], ["支払家賃", 50000]);
  await expect(ok).toBeVisible();
  await next.click();
  await amount("4000");
  await fill(page, ["支払利息", 4000], ["未払費用", 4000]);
  await expect(ok).toBeVisible();
  await next.click();
  await amount("86000");

  await expect(page.getByText("ステップ8 / 9")).toBeVisible();
  await expect(work.getByRole("group", { name: "仕分けボード" })).toHaveCount(0);
  const sheet = page.locator("section[aria-label='貸借対照表']");
  await expect(sheet.locator("[data-account]").filter({ hasText: "未払金" })).toHaveCount(0);

  // 直前のステップと同じ未払費用で書くと、1回の買い物の代金だと説明する
  await fill(page, ["備品", 60000], ["未払費用", 60000]);
  const status = page.getByRole("status").filter({ hasText: "もう一歩" });
  await expect(status).toContainText("1回の買い物");
  await expect(status).toContainText("未払金");

  await fill(page, ["備品", 60000], ["未払金", 60000]);
  await expect(ok).toBeVisible();
  await expect(sheet.locator("[data-account]").filter({ hasText: "未払金" })).toContainText("60,000");
  await expect(sheet.locator("[data-account]").filter({ hasText: "未払費用" })).toContainText("4,000");
});
