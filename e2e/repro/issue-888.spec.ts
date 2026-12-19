import { expect, test } from "@playwright/test";

// Issue #888: 定額法 ステップ4の本文に「300,000円くらいで売れそう」と答えの数字そのものが出ていて、
// 式を使わずスライダーを本文の数字に合わせるだけで通った。見込み額は本文から外し、成功文で残存価額と結びつける
test("定額法 ステップ4: 本文に残存価額の答えが出ず、成功文で売れそうな額と結びつく", async ({ page }) => {
  const guide = page.getByRole("region", { name: "ガイド" });
  const work = page.getByRole("region", { name: "ワークスペース" });
  const status = page.getByRole("status");
  const done = status.filter({ hasText: "できました" });
  const next = () => page.getByRole("button", { name: "次へ →" }).click();

  await page.goto("/units/depreciation/straight-line");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 8000 }).catch(() => {});
  await next();
  await work.getByLabel("借方の科目1").fill("車両運搬具");
  await work.getByLabel("借方の金額1").fill("1200000");
  await work.getByLabel("貸方の科目1").fill("現金");
  await work.getByLabel("貸方の金額1").fill("1200000");
  await work.getByRole("button", { name: "記帳する" }).click();
  await expect(done).toBeVisible();
  await next();
  await work.getByRole("slider", { name: /耐用年数/ }).fill("6");
  await expect(done).toBeVisible();
  await next();

  await expect(page.getByText("ステップ4 / 9")).toBeVisible();
  await expect(guide).toContainText("1年分の減価償却費が150,000円になる金額を探して");
  // 本文には答えの300,000も、答えを言い当てる見込み額の文も出ない
  await expect(guide).not.toContainText("300,000");
  await expect(guide).not.toContainText("売れそうです");

  // 式から出る300,000で達成し、成功文が初めてその額を「売れそうな見込みの額 = 残存価額」と結びつける
  await work.getByRole("slider", { name: /残存価額/ }).fill("300000");
  await expect(done).toBeVisible();
  await expect(done).toContainText("1年分が150,000円");
  await expect(done).toContainText("300,000円が、6年乗った軽バンを中古車として売れそうな見込みの額");
  await next();

  // ステップ5で残存価額300,000を持ち越した誤答は、前のステップで見つけた額として説明する
  await expect(page.getByText("ステップ5 / 9")).toBeVisible();
  await work.getByPlaceholder(/金額/).fill("75000");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(status).toContainText("前のステップで見つけた残存価額300,000を持ち越しています");
});
