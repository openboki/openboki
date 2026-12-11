import { expect, test, type Page } from "@playwright/test";

// 「ヴェネツィア式とパチョーリ」ステップ6で、絹の口のもうけ30を左「ジョヴァンニ」右「利益と損失」で移すと、
// 誤解「人名勘定の相手を取り違える」が付かず汎用文だけが出ていた
type Line = [string, string];

async function post(page: Page, debit: Line, credit: Line) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  await work.getByLabel("借方の科目1").fill(debit[0]);
  await work.getByLabel("借方の金額1").fill(debit[1]);
  await work.getByLabel("貸方の科目1").fill(credit[0]);
  await work.getByLabel("貸方の金額1").fill(credit[1]);
  await work.getByRole("button", { name: "記帳する" }).click();
}

test("ステップ6でジョヴァンニのページに書くと人名勘定の相手違いの誤解が付く", async ({ page }) => {
  await page.goto("/units/birth-of-double-entry/venetian-method-and-pacioli");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const next = page.getByRole("button", { name: "次へ →" });
  await next.click();
  await next.click();
  await post(page, ["絹(フランドル航海)", "100"], ["ニッコロ", "100"]);
  await expect(page.getByRole("status")).toContainText("できました");
  await next.click();
  await next.click();
  const work = page.getByRole("region", { name: "ワークスペース" });
  await work.getByPlaceholder("金額(ドゥカート)").fill("30");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(page.getByRole("status")).toContainText("できました");
  await next.click();
  const wrong = page.getByRole("status").filter({ hasText: "もう一歩" });
  await post(page, ["ジョヴァンニ", "30"], ["利益と損失", "30"]);
  await expect(wrong).toContainText("人名勘定の相手を取り違える");
  await post(page, ["絹(フランドル航海)", "30"], ["ジョヴァンニ", "30"]);
  await expect(wrong).toContainText("人名勘定の相手を取り違える");
});
