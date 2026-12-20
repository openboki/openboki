import { expect, test } from "@playwright/test";

// Issue #990: 18日の買いと22日の払いが同額(10)で相殺し、2行を無視した115 − 45 = 70がステップ2・5の正解と一致していた。
// 22日を一部払い(5)にし、2行を無視した値(115 − 42 = 73)では正解にならず、誤解が付くことを確かめる
const UNIT = "/units/birth-of-double-entry/memorandum-and-personal-accounts";

test("18日の買いと22日の払いを無視した115 − 42 = 73は、ステップ2でもステップ5でも正解にならず誤解が付く", async ({ page }) => {
  await page.goto(UNIT);
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const work = page.getByRole("region", { name: "ワークスペース" });
  const next = page.getByRole("button", { name: "次へ →" });
  const amount = work.getByPlaceholder(/金額/);
  const check = work.getByRole("button", { name: "確認する" });
  const wrong = page.getByRole("status").filter({ hasText: "もう一歩" });
  const done = page.getByRole("status").filter({ hasText: "できました" });

  // ステップ2: 売った115から受け取った42を引いただけの73
  await next.click();
  await amount.fill("73");
  await check.click();
  await expect(wrong).toContainText("18日");
  await expect(wrong).toContainText("22日");
  await expect(wrong).toContainText("よくある思い込み: 相手から買った・払った行を貸しと無関係に扱う");
  // 2行とも左右を逆に扱った76も正解にならない
  await amount.fill("76");
  await check.click();
  await expect(wrong).toContainText("よくある思い込み: 相手から買った分も貸しに足す");
  await amount.fill("70");
  await check.click();
  await expect(done).toBeVisible();
  await next.click();
  await next.click();

  // ステップ4: 正しく振り分ける
  const board = page.getByRole("group", { name: "仕分けボード" });
  for (const [item, box] of [
    ["3月9日", "左"],
    ["3月14日", "右"],
    ["3月18日", "右"],
    ["3月20日", "左"],
    ["3月22日", "左"],
  ]) {
    await board.getByRole("button", { name: new RegExp("^" + item) }).first().click();
    await board.getByRole("button", { name: new RegExp("^" + box) }).first().click();
  }
  await check.click();
  await expect(done).toBeVisible();
  await next.click();

  // ステップ5: ページの18日・22日の行を数えない73
  await amount.fill("73");
  await check.click();
  await expect(wrong).toContainText("3月18日");
  await expect(wrong).toContainText("3月22日");
  await expect(wrong).toContainText("よくある思い込み: 相手から買った・払った行を貸しと無関係に扱う");
  await amount.fill("70");
  await check.click();
  await expect(done).toBeVisible();
});
