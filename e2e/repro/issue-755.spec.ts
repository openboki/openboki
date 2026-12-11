import { expect, test, type Page } from "@playwright/test";

// 「航海の儲けと複式の発見」で、売った額の右を商品の口ではなく元手にすると、
// ステップ4(post)もステップ6(debug)も「どのページの左と右に書くかを見直して」の汎用文だけで、
// 既存の誤解「売った額がもうけ」が付かなかった(Issue #755)
const GENERIC = "どのページの左と右に書くかを見直して";

async function fill(page: Page, debit: [string, number], credit: [string, number]) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  await work.getByLabel("借方の科目1").fill(debit[0]);
  await work.getByLabel("借方の金額1").fill(String(debit[1]));
  await work.getByLabel("貸方の科目1").fill(credit[0]);
  await work.getByLabel("貸方の金額1").fill(String(credit[1]));
}

test("売った額の右を元手にすると、ステップ4と6で「売った額がもうけ」が付く", async ({ page }) => {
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

  await fill(page, ["ジョヴァンニ", 60], ["元手", 60]);
  await work.getByRole("button", { name: "記帳する" }).click();
  await expect(status).toContainText("もう一歩");
  await expect(status).not.toContainText(GENERIC);
  await expect(status).toContainText("よくある思い込み: 売った額がもうけ");
  await expect(status).toContainText("胡椒");

  await fill(page, ["ジョヴァンニ", 60], ["胡椒(アレクサンドリア航海)", 60]);
  await work.getByRole("button", { name: "記帳する" }).click();
  await expect(status.getByText("できました", { exact: true })).toBeVisible();
  await next();
  await next();
  await expect(page.getByText("ステップ6 / 9")).toBeVisible();

  await work.getByRole("radio").nth(2).check();
  await fill(page, ["ジョヴァンニ", 50], ["元手", 50]);
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(status).toContainText("もう一歩");
  await expect(status).not.toContainText(GENERIC);
  await expect(status).toContainText("よくある思い込み: 売った額がもうけ");
  await expect(status).toContainText("ワイン");
});
