import { expect, test, type Page } from "@playwright/test";

// 「ヴェネツィア式とパチョーリ」ステップ6で、現金30 / 元手30に「先祖のやり方ならそれで合っています」が出た(Issue #766)
type Line = [string, string];
const ANCESTOR = "先祖のやり方ならそれで合っています";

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
  while (!(await page.getByText(new RegExp(`ステップ\\s*${n}\\s*/`)).first().isVisible())) {
    await page.getByRole("button", { name: "次へ →" }).click();
  }
}

test("左を現金にして元手へ移すと「先祖のやり方なら合っている」と言わない(ヴェネツィア式とパチョーリ ステップ6)", async ({ page }) => {
  await page.goto("/units/birth-of-double-entry/venetian-method-and-pacioli");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const status = page.getByRole("status").filter({ hasText: /もう一歩|できました/ });
  await nextTo(page, 3);
  await post(page, ["絹(フランドル航海)", "100"], ["ニッコロ", "100"]);
  await expect(status).toContainText("できました");
  await nextTo(page, 5);
  await page.getByRole("region", { name: "ワークスペース" }).getByPlaceholder(/金額/).fill("30");
  await page.getByRole("button", { name: "確認する" }).click();
  await nextTo(page, 6);

  await post(page, ["現金", "30"], ["元手", "30"]);
  await expect(status).toContainText("もう一歩");
  await expect(status).not.toContainText(ANCESTOR);
  await expect(status).toContainText("よくある思い込み: もうけは現金に書く");

  // 科目は先祖の形でも、売れた額130のままなら「合っています」とは言わない
  await post(page, ["絹(フランドル航海)", "130"], ["元手", "130"]);
  await expect(status).toContainText("もう一歩");
  await expect(status).not.toContainText(ANCESTOR);
  await expect(status).toContainText("よくある思い込み: 売った額がもうけ");

  // 絹30 / 元手30の形には、引き続き先祖のやり方として説明する
  await post(page, ["絹(フランドル航海)", "30"], ["元手", "30"]);
  await expect(status).toContainText("もう一歩");
  await expect(status).toContainText(ANCESTOR);
});
