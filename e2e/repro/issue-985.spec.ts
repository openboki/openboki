import { expect, test, type Page } from "@playwright/test";

// Issue #985: 精算で仮払金を忘れて旅費20,000 / 現金20,000と書くと、「精算で現金を減らす」ではなく「全額が費用」が付いていた(預かったお金、仮のお金 ステップ6)
const URL = "/units/receivables-and-payables/temporary-and-deposits";
type Line = [string, string];

async function fill(page: Page, debit: Line[], credit: Line[]) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  const removable = work.locator("button[aria-label='行を削除']:not([disabled])");
  while ((await removable.count()) > 0) await removable.first().click();
  for (const [side, lines] of [["借方", debit], ["貸方", credit]] as const) {
    for (let i = 0; i < lines.length; i++) {
      if (i > 0) await work.getByRole("button", { name: "行を追加" }).nth(side === "借方" ? 0 : 1).click();
      await work.getByLabel(`${side}の科目${i + 1}`).fill(lines[i][0]);
      await work.getByLabel(`${side}の金額${i + 1}`).fill(lines[i][1]);
    }
  }
  await work.getByRole("button", { name: "記帳する" }).click();
}

async function predict(page: Page, values: string[]) {
  const names = ["資産", "負債", "純資産", "収益", "費用"];
  for (let i = 0; i < 5; i++) await page.getByLabel(`${names[i]}の予想`, { exact: true }).selectOption({ label: values[i] });
  await page.getByRole("button", { name: "予想して記帳する" }).click();
}

test("精算で現金を減らす誤答に「精算で現金を減らす」が付く", async ({ page }) => {
  await page.goto(URL);
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const next = () => page.getByRole("button", { name: "次へ →" }).click();
  const done = page.getByRole("status").filter({ hasText: "できました" });
  await next();
  await fill(page, [["給料", "100000"]], [["普通預金", "97000"], ["預り金", "3000"]]);
  await expect(done).toBeVisible();
  await next();
  await predict(page, ["減る", "減る", "変わらない", "変わらない", "変わらない"]);
  await next();
  await fill(page, [["立替金", "2000"]], [["現金", "2000"]]);
  await expect(done).toBeVisible();
  await next();
  await fill(page, [["仮払金", "20000"]], [["現金", "20000"]]);
  await expect(done).toBeVisible();
  await next();
  await expect(page.getByText("ステップ6 / 10")).toBeVisible();

  await fill(page, [["旅費交通費", "20000"]], [["現金", "20000"]]);
  const wrong = page.getByRole("status").filter({ hasText: "もう一歩" });
  await expect(wrong).toBeVisible();
  await expect(wrong).toContainText("よくある思い込み: 精算で現金を減らす");
});
