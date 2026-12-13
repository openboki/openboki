import { expect, type BrowserContext, type Page, test } from "@playwright/test";
import { db } from "../../scripts/monkey/session.mjs";

const U = "/units/receivables-and-payables/loans";

// トップの「続きから」(?resume=1)が、別のタブで先へ進んだ位置でなく、このタブの控えの古いステップを開いていた
const userIdOf = async (context: BrowserContext) => {
  const token = (await context.cookies())
    .filter((c) => c.name.includes("auth-token"))
    .sort((a, b) => (a.name < b.name ? -1 : 1))
    .map((c) => c.value)
    .join("");
  return JSON.parse(Buffer.from(decodeURIComponent(token).replace(/^base64-/, ""), "base64url").toString()).user.id as string;
};

const post = async (page: Page, debit: string, credit: string, amount: string) => {
  const work = page.getByRole("region", { name: "ワークスペース" });
  await work.getByLabel("借方の科目1").fill(debit);
  await work.getByLabel("借方の金額1").fill(amount);
  await work.getByLabel("貸方の科目1").fill(credit);
  await work.getByLabel("貸方の金額1").fill(amount);
  await work.getByRole("button", { name: "記帳する", exact: true }).click();
  await expect(page.getByText("できました", { exact: true })).toBeVisible();
};

/** タブAをステップ3、同じブラウザのタブBをステップ5(DBのstep = 4)まで進める */
const advanceInTwoTabs = async (page: Page, context: BrowserContext) => {
  await page.addInitScript(() => localStorage.setItem("tutorial-state", JSON.stringify({ status: "done", enabled: true })));
  await page.goto(U);
  await page.getByRole("button", { name: "次へ →" }).click();
  await post(page, "貸付金", "普通預金", "100000");
  await page.getByRole("button", { name: "次へ →" }).click();
  await expect(page.getByText("ステップ3 / 9")).toBeVisible();
  const userId = await userIdOf(context);

  const other = await context.newPage();
  await other.goto(U);
  await other.getByRole("button", { name: "続きから" }).click();
  const work = other.getByRole("region", { name: "ワークスペース" });
  for (const [k, v] of [
    ["資産の予想", "増える"],
    ["負債の予想", "変わらない"],
    ["純資産の予想", "増える"],
    ["収益の予想", "増える"],
    ["費用の予想", "変わらない"],
  ])
    await work.getByRole("combobox", { name: k, exact: true }).selectOption({ label: v });
  await other.getByRole("button", { name: /予想して記帳する/ }).click();
  await other.getByRole("button", { name: "次へ →" }).click();
  await post(other, "支払利息", "普通預金", "3000");
  await other.getByRole("button", { name: "次へ →" }).click();
  await expect(other.getByText("ステップ5 / 9")).toBeVisible();
  await expect.poll(() => db(`select step from unit_progress where user_id='${userId}' and unit_id='receivables-and-payables/loans'`)).toEqual([["4"]]);
};

test("別のタブで先へ進めたあと、古いタブでトップの「続きから」を押すと、進んだ先のステップが開く", async ({ page, context }) => {
  await advanceInTwoTabs(page, context);

  await page.getByRole("link", { name: "Open簿記" }).first().click();
  await page.getByRole("link", { name: "続きから: 貸したお金、借りたお金" }).click();
  await page.waitForURL(/resume=1/);
  await expect(page.getByText("ステップ5 / 9")).toBeVisible();
  // 別のタブの記帳も取り込まれ、戻ったステップ4は達成済みで開く
  await page.getByRole("button", { name: "← 前へ" }).click();
  await expect(page.getByText("ステップ4 / 9")).toBeVisible();
  await expect(page.getByText("できました", { exact: true })).toBeVisible();
});

test("?resume=1なしでreloadした古いタブは、今までどおり控えのステップを開く(Issue #83)", async ({ page, context }) => {
  await advanceInTwoTabs(page, context);

  await page.reload();
  await expect(page.getByText("ステップ3 / 9")).toBeVisible();
});
