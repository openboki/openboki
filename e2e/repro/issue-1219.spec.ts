import { expect, test, type Page } from "@playwright/test";

type Line = [string, number];
async function post(page: Page, debit: Line[], credit: Line[]) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  for (const [side, lines] of [["借方", debit], ["貸方", credit]] as const) {
    for (let i = 0; i < lines.length; i++) {
      if (i > 0 && (await work.getByLabel(`${side}の科目${i + 1}`).count()) === 0) {
        await work.getByRole("button", { name: "行を追加" }).nth(side === "借方" ? 0 : 1).click();
      }
      await work.getByLabel(`${side}の科目${i + 1}`).fill(lines[i][0]);
      await work.getByLabel(`${side}の金額${i + 1}`).fill(String(lines[i][1]));
    }
  }
  await page.keyboard.press("Escape");
  await work.getByRole("button", { name: "記帳する" }).click();
  await expect(page.getByRole("status").filter({ hasText: "できました" }).first()).toBeVisible();
}

// Issue #1219: 返品と運賃のステップ4は「仕入に含めるか発送費にするかを自分で決めて」と問う前に、
// 発送費の定義を「売った商品をお客さんに送る運賃をお店が負担したときは」と、この取引の条件のまま書いていた(#904の残り)
test("返品と運賃 ステップ4: 自分で決める問いの前に、この取引の答え(発送費)を本文が言わない", async ({ page }) => {
  await page.goto("/units/merchandise/returns-and-costs");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const next = page.getByRole("button", { name: "次へ →" });
  await next.click();
  await post(page, [["仕入", 52000]], [["買掛金", 50000], ["現金", 2000]]);
  await next.click();
  await post(page, [["買掛金", 10000]], [["仕入", 10000]]);
  await next.click();

  const guide = page.getByRole("region", { name: "ガイド" });
  await expect(page.getByText(/ステップ4 \//)).toBeVisible();
  await expect(guide).toContainText("自分で決めて");
  const text = await guide.innerText();
  const before = text.slice(0, text.indexOf("自分で決めて"));
  expect(before).not.toContain("お客さんに送る運賃をお店が負担したときは");
  // 問いの前に、問題文の条件(売った商品を送る、お店が負担)を発送費の定義として重ねない
  expect(before).not.toMatch(/お店が負担した.{0,10}発送費/);
  // 発送費の定義そのものは本文に残す(#904の決定)
  await expect(guide).toContainText("発送費は、");
});
