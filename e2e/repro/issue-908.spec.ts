import { expect, type BrowserContext, type Page, test } from "@playwright/test";
import { db } from "../../scripts/monkey/session.mjs";

const UNIT = "bookkeeping-basics/five-elements";
const TOPIC = "/topics/bookkeeping-basics";

// 単元を離れているあいだに別のタブで未完了に戻すと、戻ったタブが控え(sessionStorage)の完了状態を戻し、完了を書き戻していた
const userIdOf = async (context: BrowserContext) => {
  const token = (await context.cookies())
    .filter((c) => c.name.includes("auth-token"))
    .sort((a, b) => (a.name < b.name ? -1 : 1))
    .map((c) => c.value)
    .join("");
  return JSON.parse(Buffer.from(decodeURIComponent(token).replace(/^base64-/, ""), "base64url").toString()).user.id as string;
};

const progressOf = (userId: string) => db(`select status, step, reset_at is not null from unit_progress where user_id='${userId}' and unit_id='${UNIT}'`);

// issue-528.spec.tsと同じ: ステップ2を解いて進捗を作り、最後(index 10)まで終えた学習者にする
const completeUnit = async (page: Page, context: BrowserContext) => {
  await page.addInitScript(() => localStorage.setItem("tutorial-state", JSON.stringify({ status: "done", enabled: true })));
  await page.goto(`/units/${UNIT}`);
  await page.getByRole("button", { name: "次へ →" }).click();
  const work = page.getByRole("region", { name: "ワークスペース" });
  await work.getByLabel("借方の科目1").fill("現金");
  await work.getByLabel("借方の金額1").fill("1000000");
  await work.getByLabel("貸方の科目1").fill("資本金");
  await work.getByLabel("貸方の金額1").fill("1000000");
  await work.getByRole("button", { name: "記帳する", exact: true }).click();
  await expect(page.getByText("できました", { exact: true })).toBeVisible();
  const saved = page.waitForResponse((r) => r.url().includes("/rest/v1/unit_progress") && r.request().method() === "POST");
  await page.getByRole("button", { name: "次へ →" }).click();
  await saved;
  const userId = await userIdOf(context);
  db(`update unit_progress set status='completed', step=10 where user_id='${userId}' and unit_id='${UNIT}'`);
  return userId;
};

const openLastStep = async (context: BrowserContext) => {
  const a = await context.newPage();
  await a.goto(`/units/${UNIT}`);
  await a.getByRole("button", { name: "最後のステップを見る" }).click();
  await expect(a.getByText("ステップ11 / 11")).toBeVisible();
  return a;
};

// 戻ったタブはステップ1から始まり、見直しの操作をしても完了に戻らない
const expectNotWrittenBack = async (a: Page, userId: string) => {
  const loaded = a.waitForResponse((r) => r.url().includes("/rest/v1/unit_progress") && r.request().method() === "GET");
  await a.goBack();
  await loaded;
  await expect(a.getByText("ステップ1 / 11")).toBeVisible();
  await a.waitForTimeout(500);
  await expect(a.getByText("ステップ11 / 11")).toHaveCount(0);
  if (await a.getByRole("button", { name: "← 前へ" }).isVisible()) {
    await a.getByRole("button", { name: "← 前へ" }).click();
    await a.getByRole("button", { name: "次へ →" }).click();
  }
  await a.waitForTimeout(1000);
  expect(progressOf(userId)).toEqual([["started", "0", "t"]]);
  // 捨てた控えを読み込み直しで戻さない
  await a.reload();
  await expect(a.getByText("ステップ1 / 11")).toBeVisible();
  await a.waitForTimeout(500);
  await expect(a.getByText("ステップ11 / 11")).toHaveCount(0);
};

test("単元を離れているあいだに別のタブで未完了に戻すと、戻ったタブは完了の控えを戻さず、完了も書き戻さない", async ({ page, context }) => {
  const userId = await completeUnit(page, context);
  const a = await openLastStep(context);

  // 同じタブで単元を離れる(IDEがアンマウントされ、未完了に戻した知らせを受け取れない)
  await a.getByRole("link", { name: "用語集" }).first().click();
  await a.waitForURL(/\/glossary/);

  const other = await context.newPage();
  await other.goto(TOPIC);
  await other.getByRole("button", { name: /未完了に戻す/ }).first().click();
  await other.getByRole("dialog").getByRole("button", { name: "未完了に戻す" }).click();
  await expect.poll(() => progressOf(userId)).toEqual([["started", "0", "t"]]);

  await expectNotWrittenBack(a, userId);
});

test("通常のページ読み込みで単元を離れ、別のタブの単元画面で未完了に戻しても、戻ったタブは完了を書き戻さない", async ({ page, context }) => {
  const userId = await completeUnit(page, context);
  const a = await openLastStep(context);

  await a.goto("/about");

  const other = await context.newPage();
  await other.goto(`/units/${UNIT}`);
  await other.getByRole("button", { name: "未完了に戻してやり直す" }).click();
  await other.getByRole("dialog").getByRole("button", { name: "未完了に戻す" }).click();
  await expect.poll(() => progressOf(userId)).toEqual([["started", "0", "t"]]);

  await expectNotWrittenBack(a, userId);
});
