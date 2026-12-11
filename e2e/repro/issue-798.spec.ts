import { expect, test, type Page } from "@playwright/test";

// 「5つの要素と仕訳」で現金の取引に普通預金と書くと、deposit_is_cashがステップ4(借入)にしか定義されておらず、
// ステップ2・5・6では「5つの要素の動きは合っています」の汎用文だけが出ていた
type Line = [string, string];

async function post(page: Page, debit: Line, credit: Line) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  await work.getByLabel("借方の科目1").fill(debit[0]);
  await work.getByLabel("借方の金額1").fill(debit[1]);
  await work.getByLabel("貸方の科目1").fill(credit[0]);
  await work.getByLabel("貸方の金額1").fill(credit[1]);
  await page.keyboard.press("Escape");
  await work.getByRole("button", { name: "記帳する" }).click();
}

test("現金の出資・売上・家賃の支払いを普通預金で書くと、誤解「現金と普通預金の取り違え」が付く(5つの要素と仕訳 ステップ2・5・6)", async ({ page }) => {
  await page.goto("/units/bookkeeping-basics/five-elements");
  const next = page.getByRole("button", { name: "次へ →" });
  const work = page.getByRole("region", { name: "ワークスペース" });
  const done = page.getByRole("status").filter({ hasText: "できました" });
  const wrong = page.getByRole("status").filter({ hasText: "もう一歩" });
  const label = "よくある思い込み: 現金と普通預金の取り違え";
  await next.click({ timeout: 15000 });
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 3000 }).catch(() => {});

  // ステップ2: 出資
  await post(page, ["普通預金", "1000000"], ["資本金", "1000000"]);
  await expect(wrong).toContainText(label);
  await post(page, ["現金", "1000000"], ["資本金", "1000000"]);
  await expect(done).toBeVisible();
  await next.click();
  await work.getByLabel("資産の予想").selectOption("none");
  await work.getByRole("button", { name: "予想して記帳する" }).click();
  await expect(done).toBeVisible();
  await next.click();
  // ステップ4には元から定義があり、引き続き付く
  await post(page, ["普通預金", "300000"], ["借入金", "300000"]);
  await expect(wrong).toContainText(label);
  await post(page, ["現金", "300000"], ["借入金", "300000"]);
  await expect(done).toBeVisible();
  await next.click();
  // ステップ5: 売上
  await post(page, ["普通預金", "80000"], ["売上", "80000"]);
  await expect(wrong).toContainText(label);
  await post(page, ["現金", "80000"], ["売上", "80000"]);
  await expect(done).toBeVisible();
  await next.click();
  // ステップ6: 家賃の支払い
  await post(page, ["支払家賃", "50000"], ["普通預金", "50000"]);
  await expect(wrong).toContainText(label);
});
