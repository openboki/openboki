import { expect, test } from "@playwright/test";

// 「減価償却とは何か」ステップ3(もしマシンも全部費用にしたら)でマシン代の600000や、340,000を足し忘れた-600000を答えると、
// 取り違えた数字に触れず汎用文「まだ合っていません」だけが出ていた(Issue #727)
test("マシン代600000や340,000の足し忘れ-600000を答えると、取り違えた数字に触れる説明が出る", async ({ page }) => {
  await page.goto("/units/depreciation/what-is-depreciation");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  await page.getByRole("button", { name: "次へ →" }).click();
  for (const [k, v] of Object.entries({ 資産: "decrease", 負債: "none", 純資産: "decrease", 収益: "none", 費用: "increase" })) {
    await page.getByLabel(`${k}の予想`, { exact: true }).selectOption(v);
  }
  await page.getByRole("button", { name: /予想して記帳する/ }).first().click();
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  await page.getByRole("button", { name: "次へ →" }).click();
  const work = page.getByRole("region", { name: "ワークスペース" });
  const status = page.getByRole("status").filter({ hasText: "もう一歩" });
  for (const [v, text] of [["600000", "費用の額"], ["-600000", "0から"]]) {
    await work.getByPlaceholder(/金額/).fill(v);
    await work.getByRole("button", { name: "確認する" }).click();
    await expect(status).toBeVisible();
    await expect(status).not.toContainText("まだ合っていません");
    await expect(status).toContainText(text);
    await expect(status).toContainText("340,000");
  }
});
