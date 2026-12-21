import { expect, type Locator, type Page, test } from "@playwright/test";

const THEMES = ["town-shop", "ai-shu", "ledger-paper", "workbench"];

// 1280幅の仕分けボードで、箱に入れた長い科目名が3行に折れ、丸い札の枠線が文字に重なっていた
async function openBoard(page: Page) {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/units/depreciation/what-is-depreciation");
  const later = page.getByRole("button", { name: "今はしない" });
  if (await later.isVisible()) await later.click();
  const next = () => page.getByRole("button", { name: "次へ →" }).click();
  const solved = () => page.getByRole("status").filter({ hasText: "できました" }).waitFor();
  await next();
  for (const [n, v] of [["資産の予想", "減る"], ["負債の予想", "変わらない"], ["純資産の予想", "減る"], ["収益の予想", "変わらない"], ["費用の予想", "増える"]]) {
    await page.getByLabel(n, { exact: true }).selectOption({ label: v });
  }
  await page.getByRole("button", { name: "予想して記帳する" }).click();
  await solved();
  await next();
  await page.getByPlaceholder(/金額/).first().fill("-260000");
  await page.getByRole("button", { name: "確認する" }).click();
  await solved();
  await next();
  await next();
  const work = page.getByRole("region", { name: "ワークスペース" });
  await work.getByLabel("借方の科目1").fill("減価償却費");
  await work.getByLabel("借方の金額1").fill("100000");
  await work.getByLabel("貸方の科目1").fill("備品減価償却累計額");
  await work.getByLabel("貸方の金額1").fill("100000");
  await page.keyboard.press("Escape");
  await work.getByRole("button", { name: "記帳する" }).click();
  await solved();
  await next();
  return page.getByRole("group", { name: "仕分けボード" });
}

async function put(board: Locator, chip: string, box: RegExp) {
  await board.getByRole("button", { name: chip, exact: true }).click();
  await board.getByRole("button", { name: box }).click();
}

// 文字の外接矩形の4つの角が、札の角の丸みの内側にあるか。誤りの「!」と文字の重なりも返す
function measure(chip: Locator) {
  return chip.evaluate((b) => {
    const br = b.getBoundingClientRect();
    const range = document.createRange();
    const text = [...b.childNodes].find((n) => n.nodeType === Node.TEXT_NODE && n.textContent!.trim())!;
    range.selectNodeContents(text);
    const rects = [...range.getClientRects()].filter((x) => x.width > 2);
    const left = Math.min(...rects.map((x) => x.left)) - br.left;
    const top = Math.min(...rects.map((x) => x.top)) - br.top;
    const right = br.right - Math.max(...rects.map((x) => x.right));
    const bottom = br.bottom - Math.max(...rects.map((x) => x.bottom));
    const r = Math.min(parseFloat(getComputedStyle(b).borderTopLeftRadius), br.height / 2, br.width / 2);
    const inCorner = (h: number, v: number) => Math.hypot(Math.max(0, r - h), Math.max(0, r - v)) <= r;
    const mark = b.querySelector("[aria-hidden]")?.getBoundingClientRect();
    const first = rects.find((x) => Math.round(x.top) === Math.round(Math.min(...rects.map((y) => y.top))))!;
    const markOverlaps = mark ? mark.right > first.left && mark.bottom > first.top : false;
    return { inside: [inCorner(left, top), inCorner(right, top), inCorner(left, bottom), inCorner(right, bottom)].every(Boolean), markOverlaps };
  });
}

test("箱に入れた「備品減価償却累計額」が札の枠の内側に収まる(1280幅、全テーマ)", async ({ page }) => {
  const board = await openBoard(page);
  await put(board, "備品減価償却累計額", /^[^純]*負債( ←|$)/);
  const chip = board.getByRole("button", { name: /^備品減価償却累計額/ }).first();
  for (const theme of THEMES) {
    await page.evaluate((t) => {
      document.documentElement.dataset.theme = t;
    }, theme);
    expect((await measure(chip)).inside, theme).toBe(true);
  }
});

test("誤りの札の「!」が科目名の1文字目に重ならない(1280幅)", async ({ page }) => {
  const board = await openBoard(page);
  await put(board, "備品減価償却累計額", /^[^純]*負債( ←|$)/);
  await put(board, "減価償却費", /^[^純]*費用( ←|$)/);
  await put(board, "備品", /^[^純]*資産( ←|$)/);
  await put(board, "借入金", /^[^純]*負債( ←|$)/);
  await page.getByRole("button", { name: "確認する" }).click();
  const chip = board.locator("[data-wrong]").filter({ hasText: "備品減価償却累計額" });
  await expect(chip).toBeVisible();
  for (const theme of THEMES) {
    await page.evaluate((t) => {
      document.documentElement.dataset.theme = t;
    }, theme);
    const m = await measure(chip);
    expect(m.inside, theme).toBe(true);
    expect(m.markOverlaps, theme).toBe(false);
  }
});
