import { expect, test } from "@playwright/test";

// Issue #656: 単元を完了してから「未完了に戻してやり直す」と、回答の記録がある学習者なのに
// その単元とほかの単元で初回バナー「初めてですか?」が出て、トップもチュートリアルを勧めた
test("未完了に戻した後も、回答のある学習者に「初めてですか?」を出さない", async ({ browser }) => {
  const context = await browser.newContext();
  let page = await context.newPage();
  const unit = "/units/cash-and-deposits/checking-account";
  const guide = () => page.getByRole("region", { name: "ガイド" });
  const work = () => page.getByRole("region", { name: "ワークスペース" });
  const next = () => page.getByRole("button", { name: "次へ →" }).click();
  const solved = () => expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  const post = async (debit: string, credit: string, amount: string) => {
    await work().getByLabel("借方の科目1").fill(debit);
    await work().getByLabel("借方の金額1").fill(amount);
    await work().getByLabel("貸方の科目1").fill(credit);
    await work().getByLabel("貸方の金額1").fill(amount);
    await work().getByRole("button", { name: "記帳する" }).click();
    await solved();
  };

  // 初回バナーには触れずに、単元を最後まで解く
  await page.goto(unit);
  await next();
  await post("当座預金", "普通預金", "200000");
  await next();
  for (const [label, value] of [["資産の予想", "decrease"], ["負債の予想", "decrease"], ["純資産の予想", "none"], ["収益の予想", "none"], ["費用の予想", "none"]]) {
    await page.getByLabel(label, { exact: true }).selectOption(value);
  }
  await work().getByRole("button", { name: "予想して記帳する" }).click();
  await solved();
  await next();
  await post("仕入", "当座預金", "25000");
  await next();
  await post("現金", "売上", "30000");
  await next();
  await page.getByPlaceholder("金額(円)").fill("115000");
  await work().getByRole("button", { name: "確認する" }).click();
  await solved();
  await next();
  await next();
  const board = page.getByRole("group", { name: "仕分けボード" });
  for (const [chip, box] of [["checking_account", "asset"], ["cash", "asset"], ["bank_overdraft", "liability"], ["accounts_payable", "liability"]]) {
    await board.locator(`[data-chip=${chip}]`).click();
    await board.locator(`[data-drop=${box}] > button`).click();
  }
  await work().getByRole("button", { name: "確認する" }).click();
  await solved();
  await next();
  await expect(page.getByText("ステップ9 / 9")).toBeVisible();

  // タブを開き直して未完了に戻す
  await page.close();
  page = await context.newPage();
  await page.goto(unit);
  await guide().getByRole("button", { name: "未完了に戻してやり直す" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "未完了に戻す" }).click();
  // 戻し終える前に読み込み直すと、通信が途中で切れて戻らない
  await expect(page.getByRole("dialog")).toBeHidden();
  await page.reload();
  await expect(guide().getByText("小切手で払ってほしい")).toBeVisible();
  await page.waitForTimeout(2000);
  await expect(guide().getByRole("note").filter({ hasText: "初めてですか" })).toHaveCount(0);

  await page.goto("/units/cash-and-deposits/petty-cash");
  await expect(guide().getByText("細かい支払い").first()).toBeVisible();
  await page.waitForTimeout(2000);
  await expect(guide().getByRole("note").filter({ hasText: "初めてですか" })).toHaveCount(0);

  await page.goto("/");
  await expect(page.getByRole("link", { name: /^続きから: / })).toBeVisible();
  await expect(page.getByRole("link", { name: "チュートリアルを始める" })).toHaveCount(0);
  await context.close();
});
