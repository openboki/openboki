import { expect, test } from "@playwright/test";

// Issue #833: 別タブでテーマや明るさを替えると、追従するタブではボタンだけが0.15秒かけて旧テーマの色から移り、中間色が混ざっていた(#715の別タブ版)

test("別タブで明るさとテーマを替えた直後に、開いたままのタブのボタンの色も落ち着いた後の色と同じ", async ({ page, context }) => {
  await page.goto("/");
  await page.evaluate(() => {
    localStorage.setItem("theme", "workbench");
    localStorage.setItem("mode", "dark");
  });
  await page.goto("/units/merchandise/three-account-method");
  const other = await context.newPage();
  await other.goto("/units/merchandise/three-account-method");
  const read = () =>
    other.evaluate(() => {
      const help = [...document.querySelectorAll("button")].find((b) => b.textContent?.trim() === "使い方")!;
      return getComputedStyle(help).color;
    });

  for (const [group, label] of [["明るさ", "ライト"], ["テーマ", "街の小さな会社"]] as const) {
    await page.getByRole("button", { name: "テーマ", exact: true }).click();
    await page.getByRole("group", { name: group }).getByRole("button", { name: label }).click();
    await other.waitForTimeout(50);
    const early = await read();
    await other.waitForTimeout(500);
    expect(early).toBe(await read());
    await page.keyboard.press("Escape");
  }
});
