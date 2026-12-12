import { expect, test, type Page } from "@playwright/test";

// 「航海の儲けと複式の発見」ステップ6(写し忘れを見つける)で、写し忘れた行の左を現金に書き換えると、
// ステップ4で同じ形に付く誤解「後払いで売っても現金が増える」が付かず汎用文だけが出ていた(Issue #838)
async function fill(page: Page, debit: [string, number], credit: [string, number]) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  await work.getByLabel("借方の科目1").fill(debit[0]);
  await work.getByLabel("借方の金額1").fill(String(debit[1]));
  await work.getByLabel("貸方の科目1").fill(credit[0]);
  await work.getByLabel("貸方の金額1").fill(String(credit[1]));
}

test("debugで写し忘れの行の左を現金に書き換えると、後払いの売りの誤解が付く", async ({ page }) => {
  await page.goto("/units/birth-of-double-entry/venture-profit-and-double-entry");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 3000 }).catch(() => {});
  const work = page.getByRole("region", { name: "ワークスペース" });
  const status = page.getByRole("status");
  const next = () => page.getByRole("button", { name: "次へ →" }).click();
  await next();
  await work.getByRole("textbox").first().fill("30");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(status.getByText("できました", { exact: true })).toBeVisible();
  await next();
  await next();
  await fill(page, ["ジョヴァンニ", 60], ["胡椒(アレクサンドリア航海)", 60]);
  await work.getByRole("button", { name: "記帳する" }).click();
  await expect(status.getByText("できました", { exact: true })).toBeVisible();
  await next();
  await next();
  await expect(page.getByText("ステップ6 / 9")).toBeVisible();
  await work.getByRole("radio").nth(2).check();
  await fill(page, ["現金", 50], ["ワイン(クレタ航海)", 50]);
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(status).toContainText("もう一歩");
  await expect(status).toContainText("よくある思い込み: 後払いで売っても現金が増える");
  await expect(status).toContainText("まだ受け取っていません");
});
