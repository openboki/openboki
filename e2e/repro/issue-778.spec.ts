import { test, expect } from "@playwright/test";

// 仕分けボードで誤答を確認したあと、誤りの札が文字と枠の色だけで示され、色を見分けにくいと見分けられなかった(Issue #778)
test("仕分けボードの誤りの札は色以外でも見分けられる", async ({ page }) => {
  await page.goto("/units/depreciation/what-is-depreciation");
  const next = page.getByRole("button", { name: "次へ →" });
  await next.click();
  for (const [k, v] of Object.entries({ 資産: "decrease", 負債: "none", 純資産: "decrease", 収益: "none", 費用: "increase" }))
    await page.getByLabel(`${k}の予想`, { exact: true }).selectOption(v);
  await page.getByRole("button", { name: "予想して記帳する" }).click();
  await next.click();
  const ws = page.getByRole("region", { name: "ワークスペース" });
  await ws.getByPlaceholder("金額(円)").fill("-260000");
  await page.getByRole("button", { name: "確認する" }).click();
  await next.click();
  await next.click();
  await ws.getByLabel("借方の科目1").fill("減価償却費");
  await ws.getByLabel("借方の金額1").fill("100000");
  await ws.getByLabel("貸方の科目1").fill("備品減価償却累計額");
  await ws.getByLabel("貸方の金額1").fill("100000");
  await page.getByRole("button", { name: "記帳する" }).click();
  await next.click();

  const board = page.getByRole("group", { name: "仕分けボード" });
  const put = async (card: string, box: string) => {
    await board.getByRole("button", { name: card, exact: true }).click();
    await board.locator("button", { hasText: box }).click();
  };
  await put("備品減価償却累計額", "▲ 負債");
  await put("減価償却費", "－ 費用");
  await put("備品", "◆ 資産");
  await put("借入金", "▲ 負債");
  await page.getByRole("button", { name: "確認する" }).click();
  await expect(page.getByRole("status").filter({ hasText: "もう一歩" })).toBeVisible();

  // 読み上げ名は「(間違い)」のまま変わらない
  const wrongChip = board.getByRole("button", { name: "備品減価償却累計額 (間違い)", exact: true });
  const rightChip = board.getByRole("button", { name: "借入金", exact: true });
  await expect(wrongChip).toBeVisible();

  // 色を除いた見た目(線の種類・画面に見える文字)が正しい札と違う
  const look = (chip: typeof wrongChip) =>
    chip.evaluate((b) => {
      const visible = [...b.childNodes]
        .filter((n) => !(n instanceof HTMLElement && n.classList.contains("sr-only")))
        .map((n) => n.textContent)
        .join("")
        .trim();
      return { border: getComputedStyle(b).borderStyle, visible };
    });
  expect(await look(wrongChip)).toEqual({ border: "dashed", visible: "× 備品減価償却累計額" });
  expect(await look(rightChip)).toEqual({ border: "solid", visible: "借入金" });
});
