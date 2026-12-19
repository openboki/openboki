import { expect, test } from "@playwright/test";

// 定額法 ステップ7で借方に備品を書くと、説明文は「マシンの金額が増えてしまいます」なのに誤解は「資産を直接減らす」が付いていた
test("定額法 ステップ7: 借方に備品を書いた誤答に「費用と資産の混同」を付ける", async ({ page }) => {
  await page.goto("/units/depreciation/straight-line");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 8000 }).catch(() => {});
  const ws = page.getByRole("region", { name: "ワークスペース" });
  const status = page.getByRole("status");
  const next = () => page.getByRole("button", { name: "次へ →" }).click();
  const post = async (d: string, c: string, amt: number) => {
    await ws.getByLabel("借方の科目1").fill(d);
    await ws.getByLabel("借方の金額1").fill(String(amt));
    await ws.getByLabel("貸方の科目1").fill(c);
    await ws.getByLabel("貸方の金額1").fill(String(amt));
    await ws.getByRole("button", { name: "記帳する" }).click();
  };
  await next();
  await post("車両運搬具", "現金", 1200000);
  await next();
  await ws.getByRole("slider", { name: /耐用年数/ }).fill("6");
  await next();
  await ws.getByRole("slider", { name: /残存価額/ }).fill("300000");
  await next();
  await ws.getByPlaceholder(/金額/).fill("100000");
  await ws.getByRole("button", { name: "確認する" }).click();
  await next();
  for (const [k, v] of [["資産", "減る"], ["負債", "変わらない"], ["純資産", "減る"], ["収益", "変わらない"], ["費用", "増える"]])
    await ws.getByLabel(`${k}の予想`, { exact: true }).selectOption({ label: v });
  await ws.getByRole("button", { name: "予想して記帳する" }).click();
  await next();
  await expect(page.getByText("ステップ7 / 9")).toBeVisible();
  await post("備品", "備品減価償却累計額", 50000);
  await expect(status).toContainText("マシンの金額が増えてしまいます");
  await expect(status).toContainText("よくある思い込み: 費用と資産の混同");
  await expect(status).not.toContainText("資産を直接減らす");
});
