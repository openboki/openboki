import { type Page, expect, test } from "@playwright/test";

// Issue #907: 単元限定の科目「利益と損失」のポップオーバーが「用語集には載っていません」と言うのに、用語集は同じ語を別名に持つ
const work = (page: Page) => page.getByRole("region", { name: "ワークスペース" });

async function post(page: Page, debit: string, credit: string, amount: string) {
  await work(page).getByLabel("借方の科目1").fill(debit);
  await work(page).getByLabel("借方の金額1").fill(amount);
  await work(page).getByLabel("貸方の科目1").fill(credit);
  await work(page).getByLabel("貸方の金額1").fill(amount);
  await work(page).getByRole("button", { name: "記帳する" }).click();
  await expect(page.getByText("できました", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "次へ →" }).click();
}

test("結果ペインの「利益と損失」が、用語集に載っている語を「載っていません」と言わない", async ({ page }) => {
  await page.goto("/glossary");
  await expect(page.locator("#profit_and_loss_account")).toContainText("別名: 利益と損失");

  await page.goto("/units/birth-of-double-entry/venetian-method-and-pacioli");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 8000 }).catch(() => {});
  await page.getByRole("button", { name: "次へ →" }).click();
  await page.getByRole("button", { name: "次へ →" }).click();
  await post(page, "絹(フランドル航海)", "ニッコロ", "100");
  await page.getByRole("button", { name: "次へ →" }).click();
  await work(page).getByPlaceholder("金額(ドゥカート)").fill("30");
  await work(page).getByRole("button", { name: "確認する" }).click();
  await expect(page.getByText("できました", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "次へ →" }).click();
  await post(page, "絹(フランドル航海)", "利益と損失", "30");

  await page.getByRole("region", { name: "結果" }).getByRole("button", { name: "利益と損失", exact: true }).first().click();
  const popover = page.getByRole("dialog", { name: "利益と損失" });
  await popover.getByRole("button", { name: "もっと見る" }).click();
  await expect(popover).toContainText("関連: 利益と損失の勘定");
  await expect(popover).toContainText("用語集では「利益と損失の勘定」として載っています");
  await expect(popover).not.toContainText("用語集には載っていません");
});
