import { expect, test } from "@playwright/test";

// Issue #1072: ヴェネツィア式とパチョーリのステップ7「損も同じページへ」が、向きの逆になる損の振替
// (利益と損失10 / 胡椒10)を自動で記帳し、学習者は一度も自分で組み立てなかった。
// ステップ6の誤答の説明が「次のステップで別に行います」と案内するとおり、学習者が記帳する課題にする
test("ステップ7の損の振替を学習者が記帳し、残っている側に書くと誤解の説明が出る", async ({ page }) => {
  const guide = page.getByRole("region", { name: "ガイド" });
  const work = page.getByRole("region", { name: "ワークスペース" });
  const next = () => page.getByRole("button", { name: "次へ →" }).click();
  const status = page.getByRole("status").filter({ hasText: /もう一歩|できました/ });
  const fill = async (d: string, c: string, n: number) => {
    await work.getByLabel("借方の科目1").fill(d);
    await work.getByLabel("借方の金額1").fill(String(n));
    await work.getByLabel("貸方の科目1").fill(c);
    await work.getByLabel("貸方の金額1").fill(String(n));
    await work.getByRole("button", { name: "記帳する" }).click();
  };
  await page.goto("/units/birth-of-double-entry/venetian-method-and-pacioli");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  await next();
  await next();
  await fill("絹(フランドル航海)", "ニッコロ", 100);
  await expect(status).toContainText("できました");
  await next();
  await next();
  await work.getByRole("textbox").first().fill("30");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(status).toContainText("できました");
  await next();
  await fill("絹(フランドル航海)", "利益と損失", 30);
  await expect(status).toContainText("できました");
  await next();

  await expect(guide.getByRole("heading", { name: "損も同じページへ" })).toBeVisible();
  // 本文は仕訳を書かず、学習者が記帳する
  await expect(guide).not.toContainText("Per 利益と損失 // A 胡椒");
  await expect(work.getByRole("button", { name: "記帳する" })).toBeVisible();
  await expect(page.getByRole("button", { name: "次へ →" })).toHaveAttribute("aria-disabled", "true");

  // 残っている左にもう一度書く(残高を移す側を取り違える)
  await fill("胡椒(ベイルート航海)", "利益と損失", 10);
  await expect(status).toContainText("残高を移す側を取り違える");
  await expect(status).toContainText("反対の右に10");

  await fill("利益と損失", "胡椒(ベイルート航海)", 10);
  await expect(status).toContainText("できました");
  await expect(status).toContainText("利益と損失の左に10");
  await expect(page.getByRole("button", { name: "次へ →" })).toHaveAttribute("aria-disabled", "false");
});
