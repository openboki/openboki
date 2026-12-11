import { expect, test } from "@playwright/test";

// Issue #751: 用語集の「人名勘定」が、代金の受け取りを「こちらが相手に負う分」に括って説明していた。
// 受け取りは相手の負いが減る行なので、本文の「受け取ったので彼の負いが減って右」と食い違わない説明にする

test("用語集の人名勘定が、受け取ったをこちらの負いとして括らない", async ({ page }) => {
  await page.goto("/glossary#personal_account");
  const entry = page.locator("#personal_account");
  await expect(entry).toBeVisible();
  await expect(entry).not.toContainText("こちらが相手に負う分(受け取った");
  await expect(entry).toContainText("負いが減る行(受け取った)");
});
