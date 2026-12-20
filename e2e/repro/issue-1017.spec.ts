import { test, expect } from "@playwright/test";

// Issue #1017: 前提を飛ばして途中の単元を終えると、トップは次の単元を勧めたまま前提に触れなかった。
// 方針(b): ボタンは次の単元のまま、未完了の前提へのリンクを添える
test("前提が未着手の単元を終えると、トップが次の単元を勧めつつ前提の単元を知らせる", async ({ page }) => {
  await page.goto("/units/cash-and-deposits/cash-over-and-short");
  await page.getByRole("button", { name: "今はしない" }).click();
  const next = page.getByRole("button", { name: "次へ →" });
  const work = page.getByRole("region", { name: "ワークスペース" });
  const fill = async (d: string, c: string, amount: string) => {
    await work.getByLabel("借方の科目1").fill(d);
    await work.getByLabel("借方の金額1").fill(amount);
    await work.getByLabel("貸方の科目1").fill(c);
    await work.getByLabel("貸方の金額1").fill(amount);
    await work.getByRole("button", { name: "記帳する" }).click();
    await expect(page.getByText("できました", { exact: true }).first()).toBeVisible();
  };
  await next.click();
  await fill("現金過不足", "現金", "3000");
  await next.click();
  await work.getByLabel("純資産の予想").selectOption({ label: "減る" });
  await work.getByLabel("費用の予想").selectOption({ label: "増える" });
  await work.getByRole("button", { name: "予想して記帳する" }).click();
  await next.click();
  await work.getByPlaceholder(/金額/).fill("1000");
  await work.getByRole("button", { name: "確認する" }).click();
  await next.click();
  await fill("雑損", "現金過不足", "1000");
  await next.click();
  await next.click();
  await fill("現金過不足", "雑益", "2000");
  await next.click();
  await fill("雑損", "現金", "500");
  await next.click();
  await expect(page.getByText("ステップ9 / 9")).toBeVisible();

  await page.goto("/");
  const first = page.locator("main a").first();
  await expect(first).toHaveAttribute("href", "/units/cash-and-deposits/checking-account");
  const notice = page.getByText("まだ終えていない単元があります");
  await expect(notice).toBeVisible();
  await expect(notice.getByRole("link", { name: "5つの要素と仕訳" })).toHaveAttribute(
    "href",
    "/units/bookkeeping-basics/five-elements",
  );
});
