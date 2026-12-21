import { expect, test } from "@playwright/test";

// 5つの要素と仕訳 ステップ10は現金で返すのに、誤解「返済は費用」の見方が「預金が同じだけ減る」と言っていた
test("5つの要素と仕訳 ステップ10: 支払利息の誤答の見方が預金だけを言わない", async ({ page }) => {
  await page.goto("/units/bookkeeping-basics/five-elements");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 8000 }).catch(() => {});
  const ws = page.getByRole("region", { name: "ワークスペース" });
  const status = page.getByRole("status");
  const ok = status.filter({ hasText: "できました" });
  const next = () => page.getByRole("button", { name: "次へ →" }).click();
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
  await ws.getByLabel("資産の予想").selectOption({ label: "変わらない" });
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
  const board = page.getByRole("group", { name: "仕分けボード" });
  for (const [a, b] of [
    ["現金", "資産"],
    ["備品", "資産"],
    ["借入金", "負債"],
    ["資本金", "純資産"],
    ["売上", "収益"],
    ["支払家賃", "費用"],
  ]) {
    await board.getByRole("button", { name: a, exact: true }).click();
    await board.getByRole("button", { name: new RegExp(`^${b} ←`) }).click();
  }
  await ws.getByRole("button", { name: "確認する" }).click();
  await expect(ok).toBeVisible();
  await next();
  await ws.getByPlaceholder(/金額/).fill("10000");
  await ws.getByRole("button", { name: "確認する" }).click();
  await expect(ok).toBeVisible();
  await next();
  await expect(page.getByText("ステップ9 / 11")).toBeVisible();
  await ws.getByPlaceholder(/金額/).fill("680000");
  await ws.getByRole("button", { name: "確認する" }).click();
  await expect(ok).toBeVisible();
  await next();
  await post("支払利息", "現金", 100000);
  await expect(status).toContainText("よくある思い込み: 返済は費用");
  await expect(status).not.toContainText("と預金が同じだけ減る");
  // 見方は、この取引で減った現金にも当てはまる言い方になっている
  await expect(status).toContainText("現金や預金");
});
