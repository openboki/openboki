import { expect, test, type Page } from "@playwright/test";

// 「航海の儲けと複式の発見」ステップ6(写し忘れを見つける)で、写し忘れた行の右を現金50で埋めると、
// 現金を左に書いた誤解「後払いで売っても現金が増える」と受け取り前提の説明が付き、誤答の向きと逆だった(Issue #690)
async function fill(page: Page, debit: [string, number], credit: [string, number]) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  await work.getByLabel("借方の科目1").fill(debit[0]);
  await work.getByLabel("借方の金額1").fill(String(debit[1]));
  await work.getByLabel("貸方の科目1").fill(credit[0]);
  await work.getByLabel("貸方の金額1").fill(String(credit[1]));
}

test("写し忘れた行の右を現金にすると、現金が出ていく向きの誤りとして説明される", async ({ page }) => {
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
  await work.getByRole("radio").nth(2).check();
  await fill(page, ["ジョヴァンニ", 50], ["現金", 50]);
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(status).toContainText("もう一歩");
  await expect(status).toContainText("よくある思い込み: 空いた側を現金で埋める");
  await expect(status).toContainText("出ていった");
  await expect(status).not.toContainText("現金のページの左に書いている");
  await expect(status).not.toContainText("代金はまだ受け取っていません");
});
