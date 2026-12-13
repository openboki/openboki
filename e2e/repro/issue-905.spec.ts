import { expect, test } from "@playwright/test";

// Issue #905: ステップ6の計算「今月の仕入の純額」の答え42,000が、ステップ3の仕入のT勘定の図に「残高42,000(借方)」と出ていた。
// 図は左右の行を見せたまま残高を「?」に伏せ、学習者がステップ6で自分で引き算する
test("返品と運賃で、ステップ6の計算の答え42,000がステップ3の図に出ない", async ({ page }) => {
  await page.goto("/units/merchandise/returns-and-costs");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const guide = page.getByRole("region", { name: "ガイド" });
  const work = page.getByRole("region", { name: "ワークスペース" });
  await page.getByRole("button", { name: "次へ →" }).click();
  await work.getByLabel("借方の科目1").fill("仕入");
  await work.getByLabel("借方の科目1").press("Escape");
  await work.getByLabel("借方の金額1").fill("52000");
  await work.getByLabel("貸方の科目1").fill("買掛金");
  await work.getByLabel("貸方の科目1").press("Escape");
  await work.getByLabel("貸方の金額1").fill("50000");
  await work.getByRole("button", { name: "行を追加" }).nth(1).click();
  await work.getByLabel("貸方の科目2").fill("現金");
  await work.getByLabel("貸方の科目2").press("Escape");
  await work.getByLabel("貸方の金額2").fill("2000");
  await work.getByRole("button", { name: "記帳する", exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  await page.getByRole("button", { name: "次へ →" }).click();
  await expect(page.getByText(/ステップ3 \/ /)).toBeVisible();

  // 図の左右の行は残り、差額だけ伏せる
  const figure = guide.getByRole("img", { name: /仕入のT勘定/ });
  await expect(figure).toContainText("52,000");
  await expect(figure).toContainText("10,000");
  await expect(figure).toContainText("残高 ?");
  await expect(guide).not.toContainText("42,000");
});
