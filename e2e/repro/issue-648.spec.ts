import { expect, type BrowserContext, type Page, test } from "@playwright/test";
import { db } from "../../scripts/monkey/session.mjs";

const UNIT = "bookkeeping-basics/five-elements";
const TITLE = "「5つの要素と仕訳」を未完了に戻す";

// Issue #648: 確認ダイアログをキャンセル・Escで閉じたら、開いたボタンへフォーカスが戻る
const userIdOf = async (context: BrowserContext) => {
  const token = (await context.cookies()).filter((c) => c.name.includes("auth-token")).sort((a, b) => (a.name < b.name ? -1 : 1)).map((c) => c.value).join("");
  return JSON.parse(Buffer.from(decodeURIComponent(token).replace(/^base64-/, ""), "base64url").toString()).user.id as string;
};

const completeUnit = async (page: Page, context: BrowserContext) => {
  await page.addInitScript(() => localStorage.setItem("tutorial-state", JSON.stringify({ status: "done", enabled: true })));
  await page.goto(`/units/${UNIT}`);
  await page.getByRole("button", { name: "次へ →" }).click();
  const work = page.getByRole("region", { name: "ワークスペース" });
  await work.getByLabel("借方の科目1").fill("現金");
  await work.getByLabel("借方の金額1").fill("1000000");
  await work.getByLabel("貸方の科目1").fill("資本金");
  await work.getByLabel("貸方の金額1").fill("1000000");
  const saved = page.waitForResponse((r) => r.url().includes("/rest/v1/unit_progress") && r.request().method() === "POST");
  await work.getByRole("button", { name: "記帳する", exact: true }).click();
  await expect(page.getByText("できました", { exact: true })).toBeVisible();
  await saved;
  db(`update unit_progress set status='completed', step=10 where user_id='${await userIdOf(context)}' and unit_id='${UNIT}'`);
};

test("一覧の「未完了に戻す」をEsc・キャンセルで閉じるとボタンにフォーカスが戻る", async ({ page, context }) => {
  await completeUnit(page, context);
  await page.goto("/topics/bookkeeping-basics");
  const button = page.getByRole("main").getByRole("button", { name: TITLE });
  await button.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(button).toBeFocused();

  await button.click();
  await page.getByRole("dialog").getByRole("button", { name: "キャンセル" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(button).toBeFocused();
});

test("単元の「未完了に戻してやり直す」をキャンセルで閉じるとボタンにフォーカスが戻る", async ({ page, context }) => {
  await completeUnit(page, context);
  await page.evaluate(() => sessionStorage.clear());
  await page.goto(`/units/${UNIT}`);
  const button = page.getByRole("button", { name: "未完了に戻してやり直す" });
  await button.focus();
  await page.keyboard.press("Enter");
  await page.getByRole("dialog").getByRole("button", { name: "キャンセル" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(button).toBeFocused();
});
