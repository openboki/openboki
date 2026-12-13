import { expect, test, type Page } from "@playwright/test";

// Issue #920: 減価償却とは何か ステップ2(電気代の支払い)の予想で、想定済みの誤答に誤解の説明が付かず汎用文だけが出ていた

async function predictUtilities(page: Page, pick: Record<string, string>) {
  await page.goto("/units/depreciation/what-is-depreciation");
  const later = page.getByRole("button", { name: "今はしない" });
  if (await later.count()) await later.click();
  await page.getByRole("button", { name: "次へ →" }).click();
  await expect(page.getByText("ステップ2 / ")).toBeVisible();
  const work = page.getByRole("region", { name: "ワークスペース" });
  const ok = work.getByRole("button", { name: "わかった" });
  if (await ok.count()) await ok.click();
  for (const [element, label] of Object.entries(pick)) {
    await work.getByRole("combobox", { name: `${element}の予想`, exact: true }).selectOption({ label });
  }
  await work.getByRole("button", { name: "予想して記帳する" }).click();
  await expect(page.getByRole("status").filter({ hasText: "もう一歩" })).toBeVisible();
}

test("純資産を「増える」と予想すると「費用を足してもうけにする」の思い込みが出る", async ({ page }) => {
  await predictUtilities(page, { 資産: "減る", 負債: "変わらない", 純資産: "増える", 収益: "変わらない", 費用: "増える" });
  await expect(page.getByText("よくある思い込み: 費用を足してもうけにする")).toBeVisible();
});

test("純資産を「変わらない」と予想すると、免除の理由どおり誤解は付かずつながりの説明が出る", async ({ page }) => {
  await predictUtilities(page, { 資産: "減る", 負債: "変わらない", 純資産: "変わらない", 収益: "変わらない", 費用: "増える" });
  await expect(page.getByText("費用が増えると当期純利益が減り、そのぶん純資産も減ります。")).toBeVisible();
  await expect(page.getByText("よくある思い込み")).toHaveCount(0);
});
