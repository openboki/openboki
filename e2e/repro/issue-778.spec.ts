import { test, expect, type Locator } from "@playwright/test";
import fs from "node:fs";

// 仕分けボードで誤答を確認したあと、誤りの札が文字と枠の色だけで示され、色を見分けにくいと見分けられなかった(Issue #778)

// 色を除いた見た目: 線の種類と、画面に見える文字(sr-onlyを除く)
const look = (chip: Locator) =>
  chip.evaluate((b) => {
    const visible = [...b.childNodes]
      .filter((n) => !(n instanceof HTMLElement && n.classList.contains("sr-only")))
      .map((n) => n.textContent)
      .join("")
      .trim();
    return { border: getComputedStyle(b).borderStyle, visible };
  });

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
  await expect(wrongChip).toBeVisible();
  expect(await look(wrongChip)).toEqual({ border: "dashed", visible: "!備品減価償却累計額" });
  expect(await look(board.getByRole("button", { name: "借入金", exact: true }))).toEqual({ border: "solid", visible: "借入金" });
});

// 印を科目名の前に足すと、1280幅の5要素の箱で4文字の科目名が途中で折れた(#358の再発)。
// 4文字の科目名が2つある「当座預金と当座借越」の仕分けで確かめる(「貸したお金、借りたお金」の仕分けはIssue #911で記帳に変わった)
test("誤りの札でも4文字の科目名は1行で読め、箱からはみ出さない(1280幅)", async ({ page }) => {
  const UNIT = "cash-and-deposits/checking-account";
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(`/units/${UNIT}`);
  const banner = page.getByRole("button", { name: "今はしない" });
  if (await banner.isVisible()) await banner.click();
  const work = page.getByRole("region", { name: "ワークスペース" });
  const next = async () => page.getByRole("button", { name: "次へ →" }).click();
  const post = async (d: string, c: string, amount: string) => {
    await work.getByLabel("借方の科目1").fill(d);
    await work.getByLabel("借方の金額1").fill(amount);
    await work.getByLabel("貸方の科目1").fill(c);
    await work.getByLabel("貸方の金額1").fill(amount);
    await work.getByRole("button", { name: "記帳する" }).click();
  };
  // 仕分けの前のステップは単元の答えに合わせて進める
  const unit = JSON.parse(fs.readFileSync(".velite/units.json", "utf8")).find((u: { id: string }) => u.id === UNIT);
  const accounts: { id: string; name: string }[] = JSON.parse(fs.readFileSync(".velite/accounts.json", "utf8")).accounts;
  const nameOf = (id: string) => accounts.find((a) => a.id === id)!.name;
  const ELEMENT_LABELS: Record<string, string> = { asset: "資産", liability: "負債", equity: "純資産", revenue: "収益", expense: "費用" };
  const classifyIndex = unit.steps.findIndex((s: { task: { type: string } }) => s.task.type === "classify");
  for (let i = 0; i < classifyIndex; i++) {
    const t = unit.steps[i].task;
    if (t.type === "post") await post(nameOf(t.answer.debit[0].account), nameOf(t.answer.credit[0].account), String(t.answer.debit[0].amount));
    else if (t.type === "calc") {
      await work.getByPlaceholder(/^金額\(/).fill(String(t.answer));
      await work.getByRole("button", { name: "確認する" }).click();
    } else if (t.type === "predict") {
      for (const [el, v] of Object.entries(t.answer)) await work.getByLabel(`${ELEMENT_LABELS[el]}の予想`, { exact: true }).selectOption(v as string);
      await work.getByRole("button", { name: "予想して記帳する" }).click();
    }
    if (t.type !== "observe") await expect(page.getByText("できました", { exact: true }).first()).toBeVisible();
    await next();
  }
  await expect(page.getByText(new RegExp(`ステップ${classifyIndex + 1} /`))).toBeVisible();
  const board = work.getByRole("group", { name: "仕分けボード" });
  // 4文字の2科目を逆の箱に入れて、誤りの札にする
  for (const [chip, box] of [["当座預金", "負債"], ["当座借越", "資産"], ["現金", "資産"], ["買掛金", "負債"]]) {
    await board.getByRole("button", { name: chip, exact: true }).click();
    await board.getByRole("button", { name: `${box} ← ここに入れる`, exact: true }).click();
  }
  await work.getByRole("button", { name: "確認する" }).click();
  for (const theme of ["town-shop", "ai-shu", "ledger-paper", "workbench"]) {
    await page.evaluate((t) => {
      document.documentElement.dataset.theme = t;
    }, theme);
    for (const chip of ["当座預金", "当座借越"]) {
      const wrongChip = board.getByRole("button", { name: `${chip} (間違い)`, exact: true });
      expect((await look(wrongChip)).border).toBe("dashed");
      const { lines, overflow } = await wrongChip.evaluate((el) => {
        // 科目名の文字だけを数える(角の印は別の位置に描かれる)
        const r = document.createRange();
        r.selectNodeContents([...el.childNodes].find((n) => n.nodeType === Node.TEXT_NODE)!);
        const bin = el.closest("[data-drop]")!.getBoundingClientRect();
        const rects = [el, ...el.querySelectorAll("[aria-hidden]")].map((x) => x.getBoundingClientRect());
        return { lines: new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size, overflow: rects.some((x) => x.left < bin.left - 0.5 || x.right > bin.right + 0.5) };
      });
      expect(lines, `${theme} ${chip}`).toBe(1);
      expect(overflow, `${theme} ${chip}がはみ出す`).toBe(false);
    }
  }
});
