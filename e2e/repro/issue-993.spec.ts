import { expect, test } from "@playwright/test";

// Issue #993: 固定資産の売却 ステップ3(post)の本文が、売却の仕訳の4行を側と金額つきで書いていて、
// 学習者が本文を写すだけで記帳できた。本文は何を帳簿から消すかの原理までにし、左右と金額はヒントへ移す
test("固定資産の売却 ステップ3の本文が仕訳の行を側と金額つきで書かない", async ({ page }) => {
  const guide = page.getByRole("region", { name: "ガイド" });
  const next = page.getByRole("button", { name: "次へ →" });
  await page.goto("/units/depreciation/sale-of-fixed-assets");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  await next.click();
  await page.getByPlaceholder(/金額/).fill("900000");
  await page.getByRole("button", { name: "確認する" }).click();
  await expect(page.getByText("できました", { exact: true })).toBeVisible();
  await next.click();
  await expect(page.getByText("ステップ3 / 8")).toBeVisible();

  // 本文は原理(2つの勘定を消す、差は固定資産売却損という費用)まで
  await expect(guide).toContainText("固定資産売却損");
  await expect(guide).not.toContainText("左が3行、右が1行の仕訳になります");
  await expect(guide).not.toContainText("受け取った現金850,000は左です");
  await expect(guide).not.toContainText("右に1,200,000");
  await expect(guide).not.toContainText("左に300,000");
  await expect(guide).not.toContainText("右に書いて消す");
  await expect(guide).not.toContainText("左に書いて消す");

  // 左右と金額はヒントに残る
  await guide.getByRole("button", { name: "ヒントを見る" }).click();
  await expect(guide).toContainText("右に車両運搬具1,200,000");
});
