import { expect, test } from "@playwright/test";

// Issue #674: 歴史の単元の元帳(T勘定)が、人名勘定・現金・元手に5要素の「増える側」と要素の記号を出していた。
// 前の単元で「借方・貸方に増える・減るの意味は最初から入っていない」と習った直後なので、本文と食い違う。
// 仕訳エディタ(#525)と口別の勘定(#420)に合わせ、歴史の単元のT勘定は左右の見出しだけにする
test("歴史の単元の元帳(T勘定)は、5要素の増える側と要素の記号を出さない", async ({ page }) => {
  await page.goto("/units/birth-of-double-entry/venture-profit-and-double-entry");
  const result = page.getByRole("region", { name: "結果" });
  await expect(result.getByText("元帳(T勘定)")).toBeVisible();
  const ledger = result.getByRole("region", { name: "元帳" });
  await expect(ledger.getByText("借方", { exact: true }).first()).toBeVisible();
  await expect(ledger.getByText("貸方", { exact: true }).first()).toBeVisible();
  await expect(result.getByText("(増える側)")).toHaveCount(0);
  await expect(ledger).toContainText("ジョヴァンニ");
  await expect(ledger).not.toContainText("◆");
  await expect(ledger).not.toContainText("●");
});

test("現代の単元の元帳(T勘定)は、これまでどおり増える側と要素の記号を出す", async ({ page }) => {
  await page.goto("/units/cash-and-deposits/cash-over-and-short");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  await page.getByRole("button", { name: "次へ →" }).click();
  const work = page.getByRole("region", { name: "ワークスペース" });
  await work.getByLabel("借方の科目1").fill("現金過不足");
  await work.getByLabel("借方の金額1").fill("3000");
  await work.getByLabel("貸方の科目1").fill("現金");
  await work.getByLabel("貸方の金額1").fill("3000");
  await page.getByRole("button", { name: "記帳する" }).click();
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  await work.getByRole("tab", { name: "総勘定元帳(T勘定)" }).click();
  const cash = work.getByRole("button", { name: "現金", exact: true }).last().locator("..");
  await expect(cash).toContainText("◆");
  await expect(cash.locator("..")).toContainText("借方(増える側)");
});
