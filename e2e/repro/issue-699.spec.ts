import { devices, expect, test, type Page } from "@playwright/test";

// Issue #699: 390pxの概念マップで、図の点の当たりが画面上で直径7px前後しかなく、中心から4pxずれたタップが外れた

const { defaultBrowserType: _ignored, ...iphone } = devices["iPhone 13"];
test.use({ ...iphone });

const detail = (page: Page) => page.getByRole("article", { name: "概念の説明" });
const graph = (page: Page) => page.locator("[data-ready] canvas");

/** (x, y)にポインタを載せたとき、点の当たりの中にいるか(当たりの中ではカーソルが手の形になる) */
async function onNode(page: Page, x: number, y: number) {
  await page.mouse.move(x, y);
  const cursor = await page
    .locator("[data-ready]")
    .evaluate(
      (el) =>
        new Promise<string>((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve((el as HTMLElement).style.cursor))),
        ),
    );
  return cursor === "pointer";
}

/** (x, y)から(dx, dy)の向きに1pxずつ進み、当たりの外に出る手前までの距離 */
async function reach(page: Page, x: number, y: number, dx: number, dy: number) {
  let d = 0;
  while (d < 40 && (await onNode(page, x + dx * (d + 1), y + dy * (d + 1)))) d++;
  return d;
}

test("390pxの概念マップで、点の当たりは指の太さ(24px角)程度あり、中心から9pxずれたタップでも説明が替わる", async ({ page }) => {
  await page.goto("/map");
  await expect(graph(page)).toBeVisible({ timeout: 30000 });
  const box = (await graph(page).boundingBox())!;
  // force-graphは当たりの判定に使う裏のcanvasを800msおきにしか描き直さないので、zoomToFit後の倍率で描かれるまで待つ
  await page.waitForTimeout(2000);
  const before = await detail(page).getByRole("heading", { level: 2 }).textContent();

  // 点の位置は力学モデルが決めるので、格子状にポインタを動かして当たりを探す。
  // 概念が増えると隣の点の当たりが重なって幅を削るので、重なっていない点が見つかるまで探す
  let center: { cx: number; cy: number } | undefined;
  let widest = 0;
  for (let y = box.y + box.height * 0.2; y < box.y + box.height * 0.8 && !center; y += 6) {
    for (let x = box.x + box.width * 0.1; x < box.x + box.width * 0.9 && !center; x += 6) {
      if (!(await onNode(page, x, y))) continue;
      // 見つけた場所は当たりの縁なので、縦の弦の中点へ移ってから横の幅を測る
      const up = await reach(page, x, y, 0, -1);
      const down = await reach(page, x, y, 0, 1);
      const cy = y + (down - up) / 2;
      const left = await reach(page, x, cy, -1, 0);
      const right = await reach(page, x, cy, 1, 0);
      widest = Math.max(widest, left + right + 1);
      if (left + right + 1 >= 22) center = { cx: x + (right - left) / 2, cy };
      // 測った当たりの右端の先から続ける
      x += right;
    }
  }
  expect(widest).toBeGreaterThanOrEqual(22);
  const { cx, cy } = center!;

  await page.touchscreen.tap(cx + 9, cy);
  await expect(detail(page).getByRole("heading", { level: 2 })).not.toHaveText(before!);
});
