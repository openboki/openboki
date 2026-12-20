import { expect, test } from "@playwright/test";

// Issue #1002: 商品以外の後払いと手付金 ステップ2(古いショーケースを売る)で、貸方を固定資産売却益にすると
// wrong_patternsのどれにも当たらず「まだ合っていません。…」の汎用文だけが出ていた
test.describe("ショーケースの売却の誤答", () => {
  const goToStep2 = async (page: import("@playwright/test").Page) => {
    await page.goto("/units/receivables-and-payables/other-receivables-and-payables");
    await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
    await page.getByRole("button", { name: "次へ →" }).click();
    await expect(page.getByText("ステップ2 / ")).toBeVisible();
  };

  const post = async (page: import("@playwright/test").Page, credit: string) => {
    const work = page.getByRole("region", { name: "ワークスペース" });
    await work.getByLabel("借方の科目1").fill("未収入金");
    await work.getByLabel("借方の科目1").press("Escape");
    await work.getByLabel("借方の金額1").fill("50000");
    await work.getByLabel("貸方の科目1").fill(credit);
    await work.getByLabel("貸方の科目1").press("Escape");
    await work.getByLabel("貸方の金額1").fill("50000");
    await work.getByRole("button", { name: "記帳する", exact: true }).click();
    return page.getByRole("status").filter({ hasText: "もう一歩" });
  };

  test("貸方を固定資産売却益にすると、もうけが出ていない理由を言う個別の説明が出る", async ({ page }) => {
    await goToStep2(page);
    const wrong = await post(page, "固定資産売却益");
    await expect(wrong).toBeVisible();
    await expect(wrong).not.toContainText("まだ合っていません。結果の表で何が動くはずかを考えて");
    // 帳簿価額は未習なので、誤解(sale_proceeds_is_gain)ではなく個別の文で返す
    await expect(wrong).toContainText("帳簿に50,000円で載っている物を50,000円で売ったので、もうけは出ていません");
    await expect(wrong).not.toContainText("よくある思い込み");
  });

  test("貸方を売上にすると、これまでどおり誤解「備品を売ったら売上」が付く", async ({ page }) => {
    await goToStep2(page);
    const wrong = await post(page, "売上");
    await expect(wrong).toBeVisible();
    await expect(wrong).toContainText("よくある思い込み: 備品を売ったら売上");
  });
});
