import { expect, test } from "@playwright/test";

// もうけを元手へ移す振替の右をジョヴァンニ・マッテオにすると、汎用文だけで誤解「人名勘定の相手を取り違える」が付かなかった(航海の儲けと複式の発見 ステップ7)
test("航海の儲けと複式の発見 ステップ7で振替の右を人名勘定にすると誤解「人名勘定の相手を取り違える」が付く", async ({ page }) => {
  await page.goto("/units/birth-of-double-entry/venture-profit-and-double-entry");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const work = page.getByRole("region", { name: "ワークスペース" });
  const next = () => page.getByRole("button", { name: "次へ →" }).click();
  const fill = async (d: string, da: string, c: string, ca: string) => {
    await work.getByLabel("借方の科目1").fill(d);
    await work.getByLabel("借方の金額1").fill(da);
    await work.getByLabel("貸方の科目1").fill(c);
    await work.getByLabel("貸方の金額1").fill(ca);
  };
  const post = async (d: string, da: string, c: string, ca: string) => {
    await fill(d, da, c, ca);
    await work.getByRole("button", { name: "記帳する" }).click();
  };
  await next();
  await work.getByPlaceholder(/金額/).fill("30");
  await work.getByRole("button", { name: "確認する" }).click();
  await next();
  await next();
  await post("ジョヴァンニ", "60", "胡椒(アレクサンドリア航海)", "60");
  await next();
  await next();
  await work.getByRole("radio").nth(2).check();
  await fill("ジョヴァンニ", "50", "ワイン(クレタ航海)", "50");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  await next();
  const status = page.getByRole("status").filter({ hasText: "もう一歩" });
  await post("胡椒(アレクサンドリア航海)", "30", "ジョヴァンニ", "30");
  await expect(status).toContainText("よくある思い込み: 人名勘定の相手を取り違える");
  await expect(status).toContainText("ジョヴァンニ");
  await post("胡椒(アレクサンドリア航海)", "30", "マッテオ", "30");
  await expect(status).toContainText("よくある思い込み: 人名勘定の相手を取り違える");
  await expect(status).toContainText("マッテオ");
});
