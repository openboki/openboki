import { expect, test, type Page } from "@playwright/test";

// 「定額法」ステップ7「マシンの分も記帳する」で、累計額の科目を取り違えたうえ貸借逆にした仕訳に、
// 車両運搬具減価償却累計額なら汎用文だけが出て、総称の減価償却累計額なら「左右を入れ替えて」だけが出ていた(Issue #796)。
// どちらも「累計額はどの資産の分でもよい」の誤解を付け、科目(備品減価償却累計額)と向きの両方に触れることを固定する
const UNIT = "/units/depreciation/straight-line";

async function post(page: Page, debit: [string, string], credit: [string, string]) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  await work.getByLabel("借方の科目1").fill(debit[0]);
  await work.getByLabel("借方の金額1").fill(debit[1]);
  await work.getByLabel("貸方の科目1").fill(credit[0]);
  await work.getByLabel("貸方の金額1").fill(credit[1]);
  await work.getByRole("button", { name: "記帳する" }).click();
}

test("累計額の科目を取り違えたうえ貸借逆にした仕訳に、累計額を資産ごとに分ける誤解が付く", async ({ page }) => {
  await page.goto(UNIT);
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const work = page.getByRole("region", { name: "ワークスペース" });
  const next = page.getByRole("button", { name: "次へ →" });
  const done = page.getByRole("status").filter({ hasText: "できました" });
  await next.click();
  await post(page, ["車両運搬具", "1200000"], ["現金", "1200000"]);
  await expect(done).toBeVisible();
  await next.click();
  await work.getByRole("slider").focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await expect(done).toBeVisible();
  await next.click();
  await work.getByRole("slider").focus();
  for (let i = 0; i < 6; i++) await page.keyboard.press("ArrowRight");
  await expect(done).toBeVisible();
  await next.click();
  await work.getByPlaceholder(/金額/).fill("100000");
  await page.getByRole("button", { name: "確認する" }).click();
  await expect(done).toBeVisible();
  await next.click();
  for (const [name, label] of Object.entries({ 資産: "減る", 負債: "変わらない", 純資産: "減る", 収益: "変わらない", 費用: "増える" }))
    await page.getByLabel(`${name}の予想`, { exact: true }).selectOption({ label });
  await page.getByRole("button", { name: "予想して記帳する" }).click();
  await next.click();
  await expect(page.getByText("ステップ7 / 9")).toBeVisible();

  const status = page.getByRole("status").filter({ hasText: "もう一歩" });
  await post(page, ["車両運搬具減価償却累計額", "50000"], ["減価償却費", "50000"]);
  await expect(status).toContainText("よくある思い込み: 累計額はどの資産の分でもよい");
  await expect(status).toContainText("備品減価償却累計額");
  await expect(status).toContainText("左に書きます");

  await post(page, ["減価償却累計額", "50000"], ["減価償却費", "50000"]);
  await expect(status).toContainText("よくある思い込み: 累計額はどの資産の分でもよい");
  await expect(status).toContainText("備品減価償却累計額");
  await expect(status).toContainText("左に書きます");
});
