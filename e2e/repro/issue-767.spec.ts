import { expect, test, type Page } from "@playwright/test";

// 「ヴェネツィア式とパチョーリ」ステップ8で、もうけ30に損10を足した40や、損だけの10を元手へ移すと、
// 誤解が付かず「金額をもう一度確かめましょう」の汎用文だけが出た(Issue #767)
type Line = [string, string];

async function post(page: Page, debit: Line, credit: Line) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  await work.getByLabel("借方の科目1").fill(debit[0]);
  await work.getByLabel("借方の金額1").fill(debit[1]);
  await work.getByLabel("貸方の科目1").fill(credit[0]);
  await work.getByLabel("貸方の金額1").fill(credit[1]);
  await work.getByRole("button", { name: "記帳する" }).click();
}

test("利益と損失の右と左を足した40や損だけの10を移すと、誤解の説明が付く", async ({ page }) => {
  await page.goto("/units/birth-of-double-entry/venetian-method-and-pacioli");
  const next = page.getByRole("button", { name: "次へ →" });
  const done = page.getByRole("status").filter({ hasText: "できました" });
  const status = page.getByRole("status").filter({ hasText: "もう一歩" });
  await next.click();
  await next.click();
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});

  await post(page, ["絹(フランドル航海)", "100"], ["ニッコロ", "100"]);
  await expect(done).toBeVisible();
  await next.click();
  await next.click();

  // ステップ5: 胡椒の損を引いた20は、損を引かない誤解には当たらないので個別の説明文だけを出す(Issue #1012)
  const work = page.getByRole("region", { name: "ワークスペース" });
  const amount = work.getByPlaceholder("金額(ドゥカート)");
  const check = work.getByRole("button", { name: "確認する" });
  await amount.fill("20");
  await check.click();
  await expect(status).toContainText("今年全体のもうけ");
  await expect(status).not.toContainText("損を引かずに今年のもうけ");
  await amount.fill("30");
  await check.click();
  await expect(done).toBeVisible();
  await next.click();
  await post(page, ["絹(フランドル航海)", "30"], ["利益と損失", "30"]);
  await expect(done).toBeVisible();
  await next.click();
  await post(page, ["利益と損失", "10"], ["胡椒(ベイルート航海)", "10"]);
  await expect(done).toBeVisible();
  await next.click();
  await expect(page.getByText("ステップ8 / 10")).toBeVisible();

  // ステップ8: 右30に左10を足した40
  await post(page, ["利益と損失", "40"], ["元手", "40"]);
  await expect(status).toBeVisible();
  await expect(status).toContainText("40");
  await expect(status).toContainText("よくある思い込み");
  await expect(status).toContainText("損を引かずに今年のもうけ");

  // 損だけの10
  await post(page, ["利益と損失", "10"], ["元手", "10"]);
  await expect(status).toContainText("10は胡椒の損");
  await expect(status).toContainText("よくある思い込み");
  await expect(status).toContainText("損を引かずに今年のもうけ");
});
