import { expect, test, type Page } from "@playwright/test";

// Issue #1210: 絹の口のもうけを移すステップで、今年のもうけ20(絹30 − 胡椒10)や左右を足した230を移すと、
// 誤答パターンが無く汎用の「金額をもう一度確かめましょう」だけが出ていた。
// 20はステップ5の同じ20(#1012)に倣いno_misconceptionなので、誤解名ではなく説明文の有無で確かめる

const fill = async (page: Page, debit: string, credit: string, amount: number) => {
  const work = page.getByRole("region", { name: "ワークスペース" });
  await work.getByLabel("借方の科目1").fill(debit);
  await work.getByLabel("借方の科目1").press("Escape");
  await work.getByLabel("借方の金額1").fill(String(amount));
  await work.getByLabel("貸方の科目1").fill(credit);
  await work.getByLabel("貸方の科目1").press("Escape");
  await work.getByLabel("貸方の金額1").fill(String(amount));
  await work.getByRole("button", { name: "記帳する", exact: true }).click();
};

// ステップ6(利益と損失のページ)まで進める
const goToStep6 = async (page: Page) => {
  await page.goto("/units/birth-of-double-entry/venetian-method-and-pacioli");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const work = page.getByRole("region", { name: "ワークスペース" });
  const next = page.getByRole("button", { name: "次へ →" });

  await next.click();
  await next.click();
  await fill(page, "絹(フランドル航海)", "ニッコロ", 100);
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  await next.click();
  await next.click();
  await page.getByPlaceholder("金額(ドゥカート)").fill("30");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  await next.click();
};

test("ヴェネツィア式とパチョーリのステップ6で20を移すと、口のもうけと今年のもうけの取り違えを説明する", async ({ page }) => {
  await goToStep6(page);
  await fill(page, "絹(フランドル航海)", "利益と損失", 20);
  const status = page.getByRole("status").filter({ hasText: "もう一歩" });
  await expect(status).toBeVisible();
  await expect(status).not.toContainText("科目は合っています。金額をもう一度確かめましょう。");
  await expect(status).toContainText("今年全体のもうけです");
});

test("ヴェネツィア式とパチョーリのステップ6で230を移すと、左右を足した額だと説明する", async ({ page }) => {
  await goToStep6(page);
  await fill(page, "絹(フランドル航海)", "利益と損失", 230);
  const status = page.getByRole("status").filter({ hasText: "もう一歩" });
  await expect(status).toBeVisible();
  await expect(status).not.toContainText("科目は合っています。金額をもう一度確かめましょう。");
  await expect(status).toContainText("左100と右130を足した額です");
  await expect(status).toContainText("よくある思い込み");
});
