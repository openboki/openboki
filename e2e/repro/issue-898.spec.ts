import { expect, test } from "@playwright/test";

// もうけを移す振替の相手をステップ6でニッコロ、ステップ8でジョヴァンニにすると、汎用文だけで誤解「人名勘定の相手を取り違える」が付かなかった(ヴェネツィア式とパチョーリ)
test("ヴェネツィア式とパチョーリ ステップ6・8で振替の相手を人名勘定にすると誤解「人名勘定の相手を取り違える」が付く", async ({ page }) => {
  await page.goto("/units/birth-of-double-entry/venetian-method-and-pacioli");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const work = page.getByRole("region", { name: "ワークスペース" });
  const next = () => page.getByRole("button", { name: "次へ →" }).click();
  const post = async (d: string, da: string, c: string, ca: string) => {
    await work.getByLabel("借方の科目1").fill(d);
    await work.getByLabel("借方の金額1").fill(da);
    await work.getByLabel("貸方の科目1").fill(c);
    await work.getByLabel("貸方の金額1").fill(ca);
    await work.getByRole("button", { name: "記帳する" }).click();
  };
  await next();
  await next();
  await post("絹(フランドル航海)", "100", "ニッコロ", "100");
  await next();
  await next();
  await work.locator("input").first().fill("30");
  await work.getByRole("button", { name: "確認する" }).click();
  await next();
  const status = page.getByRole("status").filter({ hasText: "もう一歩" });
  await post("絹(フランドル航海)", "30", "ニッコロ", "30");
  await expect(status).toContainText("よくある思い込み: 人名勘定の相手を取り違える");
  await expect(status).toContainText("ニッコロ");
  await post("絹(フランドル航海)", "30", "利益と損失", "30");
  await next();
  await post("利益と損失", "10", "胡椒(ベイルート航海)", "10");
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  await next();
  await post("利益と損失", "20", "ジョヴァンニ", "20");
  await expect(status).toContainText("よくある思い込み: 人名勘定の相手を取り違える");
  await expect(status).toContainText("元手");
});
