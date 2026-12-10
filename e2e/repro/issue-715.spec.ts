import { expect, test, type Page } from "@playwright/test";

// Issue #715: テーマや明るさを替えると、transitionを持つボタンだけが0.15秒かけて旧テーマの色から移り、一瞬中間色が混ざっていた

async function openSwitcher(page: Page) {
  await page.goto("/");
  await page.evaluate(() => {
    localStorage.setItem("theme", "workbench");
    localStorage.setItem("mode", "dark");
  });
  await page.goto("/units/merchandise/three-account-method");
  await page.getByRole("button", { name: "テーマ", exact: true }).click();
}

function readColors(page: Page) {
  return page.evaluate(() => {
    const help = [...document.querySelectorAll("button")].find((b) => b.textContent?.trim() === "使い方")!;
    return { body: getComputedStyle(document.body).backgroundColor, helpColor: getComputedStyle(help).color };
  });
}

test("明るさをダークからライトに替えた直後に、ボタンの色も同時に切り替わる", async ({ page }) => {
  await openSwitcher(page);
  await page.getByRole("group", { name: "明るさ" }).getByRole("button", { name: "ライト" }).click();
  await page.waitForTimeout(50);
  const colors = await readColors(page);
  expect(colors.body).toBe("rgb(244, 246, 249)");
  // ワークベンチ・ライトの文字色。遷移中は rgb(194, 198, 204) などの中間色になる
  expect(colors.helpColor).toBe("rgb(22, 27, 35)");
});

test("テーマを替えた直後に、ボタンの色は落ち着いた後の色と同じ", async ({ page }) => {
  await openSwitcher(page);
  await page.getByRole("group", { name: "テーマ" }).getByRole("button", { name: "街の小さな会社" }).click();
  await page.waitForTimeout(50);
  const early = await readColors(page);
  await page.waitForTimeout(500);
  const settled = await readColors(page);
  expect(early).toEqual(settled);
});
