import { expect, test } from "@playwright/test";

// 「航海の儲けと複式の発見」ステップ4で、後払いの売りの右を「商品の口」と「現金」に分けると、
// 現金に書いた30と違う固定の額「現金のページから60が出ていった」で説明していた(Issue #1196)
test("航海の儲けと複式の発見 ステップ4で右を胡椒30と現金30に分けると、説明が60と言わない", async ({ page }) => {
  await page.goto("/units/birth-of-double-entry/venture-profit-and-double-entry");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const work = page.getByRole("region", { name: "ワークスペース" });
  const next = () => page.getByRole("button", { name: "次へ →" }).click();
  await next();
  await work.getByPlaceholder(/金額/).fill("30");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  await next();
  await next();
  await expect(page.getByText("ステップ4 / 9")).toBeVisible();
  await work.getByLabel("借方の科目1").fill("ジョヴァンニ");
  await work.getByLabel("借方の金額1").fill("60");
  await work.getByLabel("貸方の科目1").fill("胡椒(アレクサンドリア航海)");
  await work.getByLabel("貸方の金額1").fill("30");
  await work.getByRole("button", { name: "行を追加" }).nth(1).click();
  await work.getByLabel("貸方の科目2").fill("現金");
  await work.getByLabel("貸方の金額2").fill("30");
  await work.getByRole("button", { name: "記帳する" }).click();
  const status = page.getByRole("status").filter({ hasText: "もう一歩" });
  await expect(status).toBeVisible();
  await expect(status).not.toContainText("現金のページから60が出ていった");
  await expect(status).toContainText("現金は動いていません");
});
