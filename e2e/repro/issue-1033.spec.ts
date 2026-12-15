import { expect, test } from "@playwright/test";

// Issue #1033: 「細かい支払いを任せる」ステップ2で借方を前払金(別名 前渡金)にすると、誤解の説明が付かず
// 「使っている科目を見直しましょう」の汎用文だけが出ていた
test("細かい支払いを任せる ステップ2で借方を前払金にすると、小口現金との違いを言う説明が出る", async ({ page }) => {
  await page.goto("/units/cash-and-deposits/petty-cash");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const work = page.getByRole("region", { name: "ワークスペース" });
  await page.getByRole("button", { name: "次へ →" }).click();
  await expect(page.getByText("ステップ2 / 9")).toBeVisible();
  await work.getByLabel("借方の科目1").fill("前払金");
  await work.getByLabel("借方の科目1").press("Escape");
  await work.getByLabel("借方の金額1").fill("30000");
  await work.getByLabel("貸方の科目1").fill("当座預金");
  await work.getByLabel("貸方の科目1").press("Escape");
  await work.getByLabel("貸方の金額1").fill("30000");
  await work.getByRole("button", { name: "記帳する", exact: true }).click();
  const status = page.getByRole("status").filter({ hasText: "もう一歩" });
  await expect(status).toBeVisible();
  await expect(status).not.toContainText("使っている科目を見直しましょう");
  await expect(status).toContainText("小口現金");
  await expect(status).toContainText("よくある思い込み: 前渡しするお金は前払金");
  await expect(status).toContainText("あとの単元「商品以外の後払いと手付金」で詳しく学びます");
});
