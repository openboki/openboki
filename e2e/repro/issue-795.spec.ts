import { expect, test, type Page } from "@playwright/test";

// 「預かったお金、仮のお金」ステップ4で、立替金の代わりに貸付金を借方に書くと、
// 貸付金との違いに触れる説明も誤解も無く汎用文だけが出ていた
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

test("預かったお金、仮のお金 ステップ4: 貸付金には立替金との違いを説く誤解が付く", async ({ page }) => {
  await page.goto("/units/receivables-and-payables/temporary-and-deposits");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const next = page.getByRole("button", { name: "次へ →" });
  const done = page.getByRole("status").filter({ hasText: "できました" });
  await next.click();
  await post(page, [["給料", 100000]], [["普通預金", 97000], ["預り金", 3000]]);
  await expect(done).toBeVisible();
  await next.click();
  for (const [k, v] of [["資産", "減る"], ["負債", "減る"], ["純資産", "変わらない"], ["収益", "変わらない"], ["費用", "変わらない"]]) {
    await page.getByLabel(`${k}の予想`, { exact: true }).selectOption({ label: v });
  }
  await page.getByRole("button", { name: "予想して記帳する" }).click();
  await expect(done).toBeVisible();
  await next.click();
  await expect(page.getByText("ステップ4 / 10")).toBeVisible();

  await post(page, [["貸付金", 2000]], [["現金", 2000]]);
  const status = page.getByRole("status").filter({ hasText: "もう一歩" });
  await expect(status).toBeVisible();
  await expect(status).not.toContainText("使っている科目を見直しましょう");
  await expect(status).toContainText("お金そのものを貸して");
  await expect(status).toContainText("立て替えたお金も貸付金");
});
