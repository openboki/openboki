import { expect, test, type Page } from "@playwright/test";

// 「航海の儲けと複式の発見」ステップ7「もうけを元手に移す」で借方を現金にすると、profit_is_cashが貸方の現金にしか
// 当たっておらず、「どのページに書くかを見直しましょう」の汎用文だけが出ていた(Issue #705)
type Line = [string, string];

async function post(page: Page, debit: Line, credit: Line, button = "記帳する") {
  const work = page.getByRole("region", { name: "ワークスペース" });
  await work.getByLabel("借方の科目1").fill(debit[0]);
  await work.getByLabel("借方の金額1").fill(debit[1]);
  await work.getByLabel("貸方の科目1").fill(credit[0]);
  await work.getByLabel("貸方の金額1").fill(credit[1]);
  await page.keyboard.press("Escape");
  await work.getByRole("button", { name: button }).click();
}

test("もうけを元手へ移すとき借方を現金にすると、誤解「もうけは現金に書く」が付く(航海の儲けと複式の発見 ステップ7)", async ({ page }) => {
  await page.goto("/units/birth-of-double-entry/venture-profit-and-double-entry");
  const next = page.getByRole("button", { name: "次へ →" });
  const work = page.getByRole("region", { name: "ワークスペース" });
  const done = page.getByRole("status").filter({ hasText: "できました" });
  const wrong = page.getByRole("status").filter({ hasText: "もう一歩" });
  await next.click({ timeout: 15000 });
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 3000 }).catch(() => {});

  await work.getByPlaceholder("金額(ドゥカート)").fill("30");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(done).toBeVisible();
  await next.click();
  await next.click();
  await post(page, ["ジョヴァンニ", "60"], ["胡椒(アレクサンドリア航海)", "60"]);
  await expect(done).toBeVisible();
  await next.click();
  await next.click();
  await work.getByRole("radio").nth(2).check();
  await post(page, ["ジョヴァンニ", "50"], ["ワイン(クレタ航海)", "50"], "確認する");
  await expect(page.getByRole("status").filter({ hasText: "見つけました" })).toBeVisible();
  await next.click();
  await expect(page.getByText("ステップ7 / 9")).toBeVisible();

  await post(page, ["現金", "30"], ["元手", "30"]);
  await expect(wrong).toContainText("よくある思い込み: もうけは現金に書く");
  await expect(wrong).toContainText("胡椒(アレクサンドリア航海)のページ");

  // 貸方の現金には引き続き同じ誤解が付く
  await post(page, ["胡椒(アレクサンドリア航海)", "30"], ["現金", "30"]);
  await expect(wrong).toContainText("よくある思い込み: もうけは現金に書く");
});
