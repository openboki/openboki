import { expect, type Page, test } from "@playwright/test";

// Issue #978: 「次へ →」で進むと、ワークスペースが前のステップのスクロール位置のまま開き、初出のnoteが隠れていた
async function post(page: Page, debit: [string, string][], credit: [string, string][]) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  for (const [side, lines] of [["借方", debit], ["貸方", credit]] as const) {
    for (let i = 0; i < lines.length; i++) {
      if (i > 0) await work.getByRole("button", { name: "行を追加" }).nth(side === "借方" ? 0 : 1).click();
      await work.getByLabel(`${side}の科目${i + 1}`).fill(lines[i][0]);
      await work.getByLabel(`${side}の金額${i + 1}`).fill(lines[i][1]);
    }
  }
  await work.getByRole("button", { name: "記帳する" }).click();
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
}

async function postStep4(page: Page) {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/units/cash-and-deposits/petty-cash");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const next = page.getByRole("button", { name: "次へ →" });
  await next.click();
  await post(page, [["小口現金", "30000"]], [["当座預金", "30000"]]);
  await next.click();
  await next.click();
  await post(page, [["通信費", "4000"], ["消耗品費", "6500"], ["旅費交通費", "2000"]], [["小口現金", "12500"]]);
}

test("次のステップのワークスペースは先頭から見え、初出のnoteが画面内にある", async ({ page }) => {
  await postStep4(page);
  await page.getByRole("button", { name: "次へ →" }).click();
  const work = page.getByRole("region", { name: "ワークスペース" });
  const note = work.getByRole("note").filter({ hasText: "初めての「予想して記帳する」" });
  await expect(note).toBeVisible();
  expect(await work.evaluate((e) => e.scrollTop)).toBe(0);
  await expect(note).toBeInViewport();
});

test("「← 前へ」で戻ったステップのワークスペースも先頭から見える", async ({ page }) => {
  await postStep4(page);
  await page.getByRole("button", { name: "次へ →" }).click();
  const work = page.getByRole("region", { name: "ワークスペース" });
  await work.evaluate((e) => { e.scrollTop = e.scrollHeight; });
  expect(await work.evaluate((e) => e.scrollTop)).toBeGreaterThan(0);
  // 戻り先のステップ4は記帳済みの4行が残っていて、ペインより長い
  await page.getByRole("button", { name: "← 前へ" }).click();
  await expect(page.getByLabel("借方の科目3")).toHaveValue("旅費交通費");
  expect(await work.evaluate((e) => e.scrollTop)).toBe(0);
});
