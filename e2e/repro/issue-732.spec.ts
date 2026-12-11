import { devices, expect, test } from "@playwright/test";

test.use({ ...devices["iPhone 13"] });

// 390pxで誤答の説明が出ているとき、「場所を示す」で光らせた「ヒントを見る」が下の固定領域に隠れない
test("場所を示すで光らせたヒントのボタンは誤答の説明に隠れない(390px)", async ({ page }) => {
  await page.goto("/units/merchandise/cost-of-goods-sold");
  await page.getByRole("button", { name: "今はしない" }).click();
  await page.getByRole("button", { name: "次へ →" }).click();
  const tabs = page.getByRole("tablist", { name: "ペインの切り替え" });
  await tabs.getByRole("tab", { name: "ワークスペース" }).click();
  const work = page.getByRole("region", { name: "ワークスペース" });
  await work.getByPlaceholder(/金額/).first().fill("132000");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(page.getByRole("status").filter({ hasText: "もう一歩" })).toBeVisible();

  await page.getByRole("button", { name: "使い方" }).first().click();
  const dialog = page.getByRole("dialog").last();
  for (const section of await dialog.locator("button[aria-expanded='false']").all()) await section.click();
  await dialog
    .getByText("ヒントと答え", { exact: true })
    .locator("xpath=ancestor::*[.//button[contains(., '場所を示す')]][1]")
    .getByRole("button", { name: /場所を示す/ })
    .first()
    .click();
  await expect(tabs.getByRole("tab", { selected: true })).toHaveText("ガイド");

  // スクロールが落ち着くのを待ってから、ボタンの中心に別の要素が重なっていないかを見る
  await expect
    .poll(() =>
      page.evaluate(() => {
        const button = [...document.querySelectorAll("button")].find(
          (e) => e.textContent?.trim() === "ヒントを見る" && e.getBoundingClientRect().height > 0,
        );
        if (!button) return false;
        const r = button.getBoundingClientRect();
        const hit = document
          .elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2)
          .find((e) => !e.closest("[data-tour-card]") && !/ring-2/.test(String(e.className)));
        return !!hit && button.contains(hit);
      }),
    )
    .toBe(true);
});
