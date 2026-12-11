import { readFileSync } from "node:fs";
import { expect, type Page, test } from "@playwright/test";

const units = JSON.parse(readFileSync(".velite/units.json", "utf8"));
const accounts = JSON.parse(readFileSync(".velite/accounts.json", "utf8")).accounts;
const nameOf = (id: string) => accounts.find((a: { id: string }) => a.id === id).name;
const ELEMENT_LABELS: Record<string, string> = { asset: "資産", liability: "負債", equity: "純資産", revenue: "収益", expense: "費用" };
const UNIT_ID = "merchandise/three-account-method";

const openUnit = async (page: Page) => {
  await page.goto(`/units/${UNIT_ID}`);
  await page.getByRole("button", { name: "次へ →" }).waitFor();
  await page.waitForTimeout(1200);
};

const goToSandbox = async (page: Page) => {
  const unit = units.find((u: { id: string }) => u.id === UNIT_ID);
  const work = page.getByRole("region", { name: "ワークスペース" });
  await openUnit(page);
  for (const { task } of unit.steps.slice(0, -1)) {
    if (task.type === "post") {
      await work.getByLabel("借方の科目1").fill(nameOf(task.answer.debit[0].account));
      await work.getByLabel("借方の金額1").fill(String(task.answer.debit[0].amount));
      await work.getByLabel("貸方の科目1").fill(nameOf(task.answer.credit[0].account));
      await work.getByLabel("貸方の金額1").fill(String(task.answer.credit[0].amount));
      await work.getByRole("button", { name: "記帳する" }).click();
    } else if (task.type === "predict") {
      const selects = work.locator("select");
      for (const [i, key] of ["asset", "liability", "equity", "revenue", "expense"].entries()) await selects.nth(i).selectOption(task.answer[key]);
      await work.getByRole("button", { name: "予想して記帳する" }).click();
    } else if (task.type === "calc") {
      await work.getByPlaceholder("金額(円)").fill(String(task.answer));
      await work.getByRole("button", { name: "確認する" }).click();
    } else if (task.type === "classify") {
      const board = work.getByRole("group", { name: "仕分けボード" });
      for (const id of task.accounts) {
        await board.getByRole("button", { name: nameOf(id), exact: true }).click();
        await board.getByRole("button", { name: `${ELEMENT_LABELS[accounts.find((a: { id: string }) => a.id === id).element]} ← ここに入れる`, exact: true }).click();
      }
      await work.getByRole("button", { name: "確認する" }).click();
    }
    if (task.type !== "observe") await expect(page.getByRole("status").filter({ hasText: "できました" }).first()).toBeVisible();
    await page.getByRole("button", { name: "次へ →" }).click();
  }
  await expect(page.getByRole("heading", { name: "自由に試す" })).toBeVisible();
};

const showJournalPlace = async (page: Page) => {
  await page.getByRole("button", { name: "使い方" }).click();
  const item = page
    .getByRole("dialog")
    .getByRole("region", { name: /いまの画面/ })
    .locator("dt", { hasText: "仕訳帳に書く" })
    .locator("xpath=following-sibling::dd[1]");
  await item.getByRole("button", { name: /場所を示す/ }).click();
};

// Issue #739: 「仕訳帳に書く」の行き先(data-tour="journal")が自由に試すにも無いと、場所を示すが空振りする
test("自由に試すで「仕訳帳に書く」の場所を示すと仕訳エディタが光る", async ({ page }) => {
  await goToSandbox(page);
  await showJournalPlace(page);
  await expect(page.locator('[data-spotlight="journal"]')).toHaveCount(1);
});

test("postのステップの「仕訳帳に書く」も今までどおり光る", async ({ page }) => {
  const unit = units.find((u: { id: string }) => u.id === UNIT_ID);
  const firstPost = unit.steps.findIndex((s: { task: { type: string } }) => s.task.type === "post");
  await openUnit(page);
  for (let i = 0; i < firstPost; i++) await page.getByRole("button", { name: "次へ →" }).click();
  await expect(page.getByRole("region", { name: "ワークスペース" }).getByRole("button", { name: "記帳する" })).toBeVisible();
  await showJournalPlace(page);
  await expect(page.locator('[data-spotlight="journal"]')).toHaveCount(1);
});
