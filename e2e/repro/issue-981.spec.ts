import { expect, test } from "@playwright/test";

// 覚え書きからジョヴァンニ以外の行を拾った誤答(62・30)に相手の取り違えの誤解が付かず、50には18日と22日を両方引いたと言い切る説明だけが出た(覚え書きと人名勘定 ステップ2)
const UNIT = "/units/birth-of-double-entry/memorandum-and-personal-accounts";

for (const [answer, party] of [
  ["62", "家賃"],
  ["30", "ニッコロ"],
] as const) {
  test(`ステップ2で${answer}と答えると、相手の取り違えの誤解が付く`, async ({ page }) => {
    const work = page.getByRole("region", { name: "ワークスペース" });
    await page.goto(UNIT);
    await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
    await page.getByRole("button", { name: "次へ →" }).click();
    await expect(page.getByText("ステップ2 / 7")).toBeVisible();
    await work.getByPlaceholder("金額(ドゥカート)").fill(answer);
    await work.getByRole("button", { name: "確認する" }).click();
    const wrong = page.getByRole("status").filter({ hasText: "もう一歩" });
    await expect(wrong).toContainText(party);
    await expect(wrong).toContainText("よくある思い込み: 人名勘定の相手を取り違える");
  });
}

test("ステップ2で50と答えると、相手違いの行を引いた場合にも触れる", async ({ page }) => {
  const work = page.getByRole("region", { name: "ワークスペース" });
  await page.goto(UNIT);
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  await page.getByRole("button", { name: "次へ →" }).click();
  await expect(page.getByText("ステップ2 / 7")).toBeVisible();
  await work.getByPlaceholder("金額(ドゥカート)").fill("50");
  await work.getByRole("button", { name: "確認する" }).click();
  const wrong = page.getByRole("status").filter({ hasText: "もう一歩" });
  await expect(wrong).toContainText("マッテオ");
  await expect(wrong).toContainText("ニッコロ");
});
