import { expect, test, type Page } from "@playwright/test";

// 「ヴェネツィア式とパチョーリ」ステップ6・8で、もうけを移す振替の借方を現金にしても誤解「もうけは現金に書く」が付かず、
// 貸借を逆にしたうえ元手へ直接移す形(元手30 / 絹30)も汎用文だけが出ていた(Issue #765)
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

async function nextTo(page: Page, n: number) {
  const step = page.getByText(new RegExp(`ステップ\\s*${n}\\s*/`)).first();
  while (!(await step.isVisible())) {
    await page.getByRole("button", { name: "次へ →" }).click();
  }
}

test("もうけの振替で借方を現金にする形と、元手へ逆に移す形に誤解の説明が付く(ヴェネツィア式とパチョーリ ステップ6・8)", async ({ page }) => {
  await page.goto("/units/birth-of-double-entry/venetian-method-and-pacioli");
  const work = page.getByRole("region", { name: "ワークスペース" });
  const status = page.getByRole("status").filter({ hasText: /もう一歩|できました/ });
  await page.getByRole("button", { name: "次へ →" }).click({ timeout: 15000 });
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 3000 }).catch(() => {});

  await nextTo(page, 3);
  await post(page, ["絹(フランドル航海)", "100"], ["ニッコロ", "100"]);
  await expect(status).toContainText("できました");
  await nextTo(page, 5);
  await work.getByPlaceholder(/金額/).fill("30");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(status).toContainText("できました");
  await nextTo(page, 6);

  // 借方を現金にする(#705で直った形)
  await post(page, ["現金", "30"], ["利益と損失", "30"]);
  await expect(status).toContainText("もうけは現金に書く");

  // 貸借を逆にしたうえ元手へ直接移す
  await post(page, ["元手", "30"], ["絹(フランドル航海)", "30"]);
  await expect(status).toContainText("残高を移す側を取り違える");
  await expect(status).toContainText("消すには反対の左に30を書きます");
  await expect(status).toContainText("いったん利益と損失のページに集める");

  await post(page, ["絹(フランドル航海)", "30"], ["利益と損失", "30"]);
  await expect(status).toContainText("できました");
  await nextTo(page, 7);
  await post(page, ["利益と損失", "10"], ["胡椒(ベイルート航海)", "10"]);
  await expect(status).toContainText("できました");
  await nextTo(page, 8);
  await post(page, ["現金", "20"], ["元手", "20"]);
  await expect(status).toContainText("もうけは現金に書く");
});
