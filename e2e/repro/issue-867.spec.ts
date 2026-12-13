import { expect, test } from "@playwright/test";

// 「航海の儲けと複式の発見」ステップ7で、運賃か関税の片方だけを引き忘れた40・50を元手へ移すと、
// 60に付く誤解venture_costs_only_priceが当てはまるのに汎用文だけが出ていた(Issue #867。ステップ2は#806で直った)
test("航海の儲けと複式の発見 ステップ7で40・50を元手へ移すと引き忘れた方の名前と誤解の説明が付く", async ({ page }) => {
  const work = page.getByRole("region", { name: "ワークスペース" });
  const next = page.getByRole("button", { name: "次へ →" });
  const status = page.getByRole("status").filter({ hasText: "もう一歩" });
  const fill = async (d: string, da: string, c: string, ca: string) => {
    await work.getByLabel("借方の科目1").fill(d);
    await work.getByLabel("借方の金額1").fill(da);
    await work.getByLabel("貸方の科目1").fill(c);
    await work.getByLabel("貸方の金額1").fill(ca);
    await page.keyboard.press("Tab");
  };
  await page.goto("/units/birth-of-double-entry/venture-profit-and-double-entry");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  await next.click();
  await expect(page.getByText("ステップ2 / 9")).toBeVisible();
  await work.getByRole("textbox").first().fill("30");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(page.getByText("できました", { exact: true })).toBeVisible();
  await next.click();
  await next.click();
  await expect(page.getByText("ステップ4 / 9")).toBeVisible();
  await fill("ジョヴァンニ", "60", "胡椒(アレクサンドリア航海)", "60");
  await page.getByRole("button", { name: "記帳する" }).click();
  await expect(page.getByText("できました", { exact: true })).toBeVisible();
  await next.click();
  await next.click();
  await expect(page.getByText("ステップ6 / 9")).toBeVisible();
  await work.getByRole("radio").nth(2).check();
  await fill("ジョヴァンニ", "50", "ワイン(クレタ航海)", "50");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(page.getByText("できました", { exact: true })).toBeVisible();
  await next.click();
  await expect(page.getByText("ステップ7 / 9")).toBeVisible();

  for (const [value, missed] of [
    ["40", "関税10"],
    ["50", "運賃20"],
  ]) {
    await fill("胡椒(アレクサンドリア航海)", value, "元手", value);
    await page.getByRole("button", { name: "記帳する" }).click();
    await expect(status).toBeVisible();
    await expect(status).not.toContainText("金額をもう一度確かめましょう");
    await expect(status).toContainText(missed);
    await expect(status).toContainText("よくある思い込み: 運賃や関税を引かない");
  }
});
