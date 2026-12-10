import { expect, test, type Page } from "@playwright/test";

// 「商品以外の後払いと手付金」ステップ5で右の2行を両方間違えると、1行ずつなら付く誤解がどちらも付かなかった(Issue #702)
const UNIT = "/units/receivables-and-payables/other-receivables-and-payables";

async function post(page: Page, debit: [string, number][], credit: [string, number][]) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  const removable = work.locator("button[aria-label='行を削除']:not([disabled])");
  while ((await removable.count()) > 0) await removable.first().click();
  for (const [side, lines] of [["借方", debit], ["貸方", credit]] as const) {
    for (let i = 0; i < lines.length; i++) {
      if (i > 0) await work.getByRole("button", { name: "行を追加" }).nth(side === "借方" ? 0 : 1).click();
      await work.getByLabel(`${side}の科目${i + 1}`).fill(lines[i][0]);
      await work.getByLabel(`${side}の金額${i + 1}`).fill(String(lines[i][1]));
    }
  }
  await work.getByRole("button", { name: "記帳する" }).click();
}

test("手付金の精算で右の2行を両方間違えても誤解が付く", async ({ page }) => {
  await page.goto(UNIT);
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const status = page.getByRole("status").filter({ hasText: /できました|もう一歩/ });
  const next = page.getByRole("button", { name: "次へ →" });
  await next.click();
  await post(page, [["未収入金", 50000]], [["備品", 50000]]);
  await expect(status).toContainText("できました");
  await next.click();
  const work = page.getByRole("region", { name: "ワークスペース" });
  for (const [el, v] of [["資産", "増える"], ["負債", "増える"], ["純資産", "変わらない"], ["収益", "変わらない"], ["費用", "変わらない"]]) {
    await work.getByLabel(`${el}の予想`, { exact: true }).selectOption({ label: v });
  }
  await page.getByRole("button", { name: "予想して記帳する" }).click();
  await next.click();
  await post(page, [["前払金", 10000]], [["現金", 10000]]);
  await expect(status).toContainText("できました");
  await next.click();

  await post(page, [["仕入", 40000]], [["前受金", 10000], ["未払金", 30000]]);
  await expect(status).toContainText("もう一歩");
  await expect(status).toContainText("よくある思い込み");

  await post(page, [["仕入", 40000]], [["現金", 10000], ["未払金", 30000]]);
  await expect(status).toContainText("商品の後払いも未収入金・未払金");
});
