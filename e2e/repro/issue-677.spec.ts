import { expect, type Page, test } from "@playwright/test";

// Issue #677: view: noneの単元で「使い方」が画面に無い仕訳帳・元帳・さかのぼりを案内し、元帳の「場所を示す」が何も光らなかった

async function expectNoBookTopics(page: Page) {
  await page.getByRole("button", { name: "使い方" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByText("ワークスペース(書く)", { exact: true }).click();
  await dialog.getByText("結果(見る)", { exact: true }).click();
  for (const title of ["仕訳帳に書く", "影響の表示", "記帳済みの一覧", "総勘定元帳(T勘定)", "帳簿をさかのぼる"]) {
    await expect(dialog.getByText(title, { exact: true })).toHaveCount(0);
  }
  await expect(dialog.getByText("この単元にはまだ仕訳帳も結果の表もありません。")).toHaveCount(2);
  await expect(dialog.getByText("問題文の金額を押すと、仕訳帳の金額欄に入ります。")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
}

test("view: noneの単元の「使い方」は記帳の場が無い機能を案内しない", async ({ page }) => {
  await page.goto("/units/birth-of-double-entry/memorandum-and-personal-accounts");
  await expect(page.getByText("この時代にはまだ仕訳帳も結果の表もありません。")).toBeVisible();
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 3000 }).catch(() => {});
  await expectNoBookTopics(page);

  await page.getByRole("button", { name: "次へ →" }).click();
  await expect(page.getByText(/ステップ2 \//)).toBeVisible();
  await expectNoBookTopics(page);
});
