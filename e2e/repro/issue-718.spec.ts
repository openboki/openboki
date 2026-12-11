import { test, expect } from "@playwright/test";

// Issue #718: さかのぼりを0にすると、画面は「記帳前」なのにaria-valuetextは「0件目まで」だった
test("帳簿をさかのぼるを0にすると aria-valuetext が画面と同じ「記帳前」になる", async ({ page }) => {
  await page.goto("/units/merchandise/returns-and-costs");
  await page.getByRole("button", { name: "今はしない" }).click().catch(() => {});
  await page.getByRole("button", { name: "次へ →" }).click();
  const work = page.getByRole("region", { name: "ワークスペース" });
  const post = async (debit: [string, number][], credit: [string, number][]) => {
    for (const [side, lines] of [["借方", debit], ["貸方", credit]] as const) {
      for (let i = 0; i < lines.length; i++) {
        if (i > 0) await work.getByRole("button", { name: "行を追加" }).nth(side === "借方" ? 0 : 1).click();
        await work.getByLabel(`${side}の科目${i + 1}`).fill(lines[i][0]);
        await work.getByLabel(`${side}の金額${i + 1}`).fill(String(lines[i][1]));
      }
    }
    await work.getByRole("button", { name: "記帳する" }).click();
    await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  };
  await post([["仕入", 52000]], [["買掛金", 50000], ["現金", 2000]]);
  await page.getByRole("button", { name: "次へ →" }).click();
  await post([["買掛金", 10000]], [["仕入", 10000]]);
  const slider = page.getByRole("slider", { name: /帳簿をさかのぼる/ });
  await expect(slider).toHaveAttribute("aria-valuetext", "最新");
  await slider.fill("1");
  await expect(slider).toHaveAttribute("aria-valuetext", "1件目まで");
  await slider.fill("0");
  await expect(page.getByRole("region", { name: "結果" })).toContainText("記帳前");
  await expect(slider).toHaveAttribute("aria-valuetext", "記帳前");
});
