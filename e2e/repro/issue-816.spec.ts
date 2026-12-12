import { expect, test } from "@playwright/test";

// Issue #816: tweakのスライダーの値が「1,200,000 円」「4 年」と数字と単位のあいだに空白を入れ、
// 同じペインの「200,000円」と表記が混ざっていた(定額法 ステップ3・4、aria-valuetextも)
test("tweakのスライダーの値が数字と単位を詰めて書く", async ({ page }) => {
  const work = page.getByRole("region", { name: "ワークスペース" });
  const next = page.getByRole("button", { name: "次へ →" });
  const done = page.getByRole("status").filter({ hasText: "できました" });

  await page.goto("/units/depreciation/straight-line");
  await next.click();
  await work.getByLabel("借方の科目1").fill("車両運搬具");
  await work.getByLabel("借方の金額1").fill("1200000");
  await work.getByLabel("貸方の科目1").fill("現金");
  await work.getByLabel("貸方の金額1").fill("1200000");
  await work.getByRole("button", { name: "記帳する" }).click();
  await expect(done).toBeVisible();
  await next.click();

  await expect(page.getByText("ステップ3 / 9")).toBeVisible();
  const life = work.getByRole("slider", { name: /耐用年数/ });
  await expect(life).toHaveAttribute("aria-valuetext", "4年");
  await expect(work.getByText("1,200,000円", { exact: true }).first()).toBeVisible();
  await expect(work).not.toContainText(/\d (円|年)/);
  await life.fill("6");
  await expect(done).toBeVisible();
  await next.click();

  await expect(page.getByText("ステップ4 / 9")).toBeVisible();
  const residual = work.getByRole("slider", { name: /残存価額/ });
  await residual.fill("300000");
  await expect(residual).toHaveAttribute("aria-valuetext", "300,000円");
  await expect(work.getByText("300,000円", { exact: true }).first()).toBeVisible();
  await expect(work).not.toContainText(/\d (円|年)/);
});
