import { expect, test } from "@playwright/test";

// 5つの要素と仕訳 ステップ9で資産の合計1,330,000から50,000を引いた1,280,000を答えると、
// 説明文は資産の合計と現金の取り違えを言うのに、向きが逆の誤解「資産は現金だけ」が付いていた(Issue #1178)
test("5つの要素と仕訳 ステップ9: 1,280,000の誤答に「資産は現金だけ」ではなく資産の合計と現金の残高の取り違えが付く", async ({ page }) => {
  await page.goto("/units/bookkeeping-basics/five-elements");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 8000 }).catch(() => {});
  const ws = page.getByRole("region", { name: "ワークスペース" });
  const status = page.getByRole("status");
  const ok = status.filter({ hasText: "できました" });
  const next = () => page.getByRole("button", { name: "次へ →" }).first().click();
  const post = async (d: string, c: string, amt: number) => {
    await ws.getByLabel("借方の科目1").fill(d);
    await ws.getByLabel("借方の金額1").fill(String(amt));
    await ws.getByLabel("貸方の科目1").fill(c);
    await ws.getByLabel("貸方の金額1").fill(String(amt));
    await ws.getByRole("button", { name: "記帳する" }).click();
  };
  await next();
  await post("現金", "資本金", 1000000);
  await expect(ok).toBeVisible();
  await next();
  await ws.getByLabel("資産の予想", { exact: true }).selectOption({ label: "変わらない" });
  await ws.getByRole("button", { name: "予想して記帳する" }).click();
  await next();
  await post("現金", "借入金", 300000);
  await expect(ok).toBeVisible();
  await next();
  await post("現金", "売上", 80000);
  await expect(ok).toBeVisible();
  await next();
  await post("支払家賃", "現金", 50000);
  await expect(ok).toBeVisible();
  await next();
  const board = ws.getByRole("group", { name: "仕分けボード" });
  for (const [chip, box] of [["現金", "資産"], ["備品", "資産"], ["借入金", "負債"], ["資本金", "純資産"], ["売上", "収益"], ["支払家賃", "費用"]]) {
    await board.getByRole("button", { name: chip, exact: true }).click();
    await board.getByRole("button", { name: `${box} ← ここに入れる`, exact: true }).click();
  }
  await ws.getByRole("button", { name: "確認する" }).click();
  await expect(ok).toBeVisible();
  await next();
  const amount = ws.getByPlaceholder(/^金額\(/);
  await amount.fill("10000");
  await ws.getByRole("button", { name: "確認する" }).click();
  await expect(ok).toBeVisible();
  await next();
  await expect(page.getByText("ステップ9 / 11")).toBeVisible();
  await amount.fill("1280000");
  await ws.getByRole("button", { name: "確認する" }).click();
  await expect(status).toContainText("1,330,000は現金と備品を合わせた資産の合計");
  await expect(status).not.toContainText("資産は現金だけ");
  await expect(page.getByText("よくある思い込み: 資産の合計と現金の残高の取り違え")).toBeVisible();
});
