import { expect, test } from "@playwright/test";

// 動的ルートのnotFound()でも、JSの読み込み前から選んだテーマで404が描画される

for (const path of ["/units/nope/nope", "/topics/nope", "/paths/nope"]) {
  test(`${path} はハイドレーション前から保存したテーマとダークで描画される`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    await page.evaluate(() => {
      localStorage.theme = "ai-shu";
      localStorage.mode = "dark";
    });
    // JSを遅らせて、クライアント描画の前の状態を見る
    await page.route(/\/_next\/static\/.*\.js/, async (route) => {
      await new Promise((r) => setTimeout(r, 1500));
      await route.continue();
    });
    const response = await page.goto(path, { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBe(404);
    const state = await page.evaluate(() => ({
      theme: document.documentElement.dataset.theme,
      mode: document.documentElement.dataset.mode,
      bg: getComputedStyle(document.body).backgroundColor,
    }));
    expect(state).toEqual({ theme: "ai-shu", mode: "dark", bg: "rgb(19, 24, 34)" });
    // JS無しのHTMLに404の案内が入っている
    expect(await response?.text()).toContain("ページが見つかりません");
  });
}
