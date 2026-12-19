import { expect, type BrowserContext, type Page, test } from "@playwright/test";
import { db } from "../../scripts/monkey/session.mjs";

const UNIT = "bookkeeping-basics/five-elements";
const STALE = "別のタブでこの単元を未完了に戻したため、このタブの進捗は保存しません。";

// Issue #713: 完了の表示が古いタブで「未完了に戻す」を押すと、DBは変わらないのに学習中の別タブが保存を止めていた
const userIdOf = async (context: BrowserContext) => {
  const token = (await context.cookies()).filter((c) => c.name.includes("auth-token")).sort((a, b) => (a.name < b.name ? -1 : 1)).map((c) => c.value).join("");
  return JSON.parse(Buffer.from(decodeURIComponent(token).replace(/^base64-/, ""), "base64url").toString()).user.id as string;
};
const progressOf = (userId: string) => db(`select status, step from unit_progress where user_id='${userId}' and unit_id='${UNIT}'`);

const postCapital = async (page: Page) => {
  const work = page.getByRole("region", { name: "ワークスペース" });
  await work.getByLabel("借方の科目1").fill("現金");
  await work.getByLabel("借方の金額1").fill("1000000");
  await work.getByLabel("貸方の科目1").fill("資本金");
  await work.getByLabel("貸方の金額1").fill("1000000");
  await work.getByRole("button", { name: "記帳する", exact: true }).click();
  await expect(page.getByText("できました", { exact: true })).toBeVisible();
};

// ステップ2を解いて進捗を作り、完了した学習者にする
const completeUnit = async (page: Page, context: BrowserContext) => {
  await page.addInitScript(() => localStorage.setItem("tutorial-state", JSON.stringify({ status: "done", enabled: true })));
  await page.goto(`/units/${UNIT}`);
  await page.getByRole("button", { name: "次へ →" }).click();
  await postCapital(page);
  const saved = page.waitForResponse((r) => r.url().includes("/rest/v1/unit_progress") && r.request().method() === "POST");
  await page.getByRole("button", { name: "次へ →" }).click();
  await saved;
  const userId = await userIdOf(context);
  db(`update unit_progress set status='completed', step=10 where user_id='${userId}' and unit_id='${UNIT}'`);
  return userId;
};

test("完了の表示が古いテーマ画面で「未完了に戻す」を押しても、別のタブで学習中の単元の保存は止まらない", async ({ page, context }) => {
  const userId = await completeUnit(page, context);
  // テーマ画面を完了の表示のまま開いておく
  const topic = await context.newPage();
  await topic.goto("/topics/bookkeeping-basics");
  const resetInList = topic.getByRole("button", { name: /を未完了に戻す$/ }).first();
  await expect(resetInList).toBeVisible();

  // 単元のタブで未完了に戻し、新しい周のステップ2を解いて3へ進む
  const unit = await context.newPage();
  await unit.goto(`/units/${UNIT}`);
  await unit.getByRole("button", { name: "未完了に戻してやり直す" }).click();
  await unit.getByRole("dialog").getByRole("button", { name: "未完了に戻す" }).click();
  await expect(unit.getByRole("dialog")).toBeHidden();
  await unit.getByRole("button", { name: "次へ →" }).click();
  await postCapital(unit);
  const saved = unit.waitForResponse((r) => r.url().includes("/rest/v1/unit_progress") && r.request().method() === "POST");
  await unit.getByRole("button", { name: "次へ →" }).click();
  await saved;
  expect(progressOf(userId)).toEqual([["started", "2"]]);

  // 古いテーマ画面で「未完了に戻す」。単元はもう完了ではないので、DBは変わらない
  await resetInList.click();
  await topic.getByRole("dialog").getByRole("button", { name: "未完了に戻す" }).click();
  await expect(topic.getByRole("dialog")).toBeHidden();
  expect(progressOf(userId)).toEqual([["started", "2"]]);
  // テーマ画面は最新の進捗(学習中)に合わせる
  const row = topic.getByRole("listitem").filter({ has: topic.getByRole("link", { name: "5つの要素と仕訳", exact: true }) });
  await expect(row.getByText("学習中", { exact: true })).toBeVisible();
  await expect(row.getByRole("button", { name: "「5つの要素と仕訳」を未完了に戻す" })).toHaveCount(0);

  // 学習中のタブは古いタブ扱いにならない
  await unit.waitForTimeout(500);
  await expect(unit.getByRole("alert").filter({ hasText: STALE })).toHaveCount(0);
});
