import { expect, test, type Page } from "@playwright/test";

// 「返品と運賃」ステップ5で、割れて返品された菓子を「貸倒損失 / 売掛金」と記帳すると、
// 既存の誤解「返品も貸倒れ」が付かず汎用文だけが出ていた
type Line = [string, number];

async function post(page: Page, debit: Line[], credit: Line[]) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  for (const [side, lines] of [["借方", debit], ["貸方", credit]] as const) {
    for (let i = 0; i < lines.length; i++) {
      if (i > 0) await work.getByRole("button", { name: "行を追加" }).nth(side === "借方" ? 0 : 1).click();
      await work.getByLabel(`${side}の科目${i + 1}`).fill(lines[i][0]);
      await work.getByLabel(`${side}の金額${i + 1}`).fill(String(lines[i][1]));
    }
  }
  await work.getByRole("button", { name: "記帳する" }).click();
}

test("返品と運賃 ステップ5: 貸倒損失には返品も貸倒れの誤解が付く", async ({ page }) => {
  await page.goto("/units/merchandise/returns-and-costs");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const next = page.getByRole("button", { name: "次へ →" });
  const done = page.getByRole("status").filter({ hasText: "できました" });
  await next.click();
  await post(page, [["仕入", 52000]], [["買掛金", 50000], ["現金", 2000]]);
  await expect(done).toBeVisible();
  await next.click();
  await post(page, [["買掛金", 10000]], [["仕入", 10000]]);
  await expect(done).toBeVisible();
  await next.click();
  await post(page, [["売掛金", 30000], ["発送費", 1500]], [["売上", 30000], ["現金", 1500]]);
  await expect(done).toBeVisible();
  await next.click();
  await expect(page.getByText("ステップ5 / 8")).toBeVisible();

  await post(page, [["貸倒損失", 5000]], [["売掛金", 5000]]);
  const status = page.getByRole("status").filter({ hasText: "もう一歩" });
  await expect(status).toBeVisible();
  await expect(status).toContainText("返品も貸倒れ");
});
