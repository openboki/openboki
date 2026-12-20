import { expect, test } from "@playwright/test";

// Issue #695: ツアーを12/12の「閉じる」で抜けるとチュートリアルがstartedのまま残り、
// 別の単元を最後まで終えてもトップが「続きから: はじめての記帳」を出し続けた
test("ツアーを閉じて別の単元を終えたら、トップがその単元の次を勧める", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "チュートリアルを始める" }).click();
  const tour = page.locator("[data-tour-card]");
  for (let i = 0; i < 16; i++) {
    const t = await tour.innerText();
    if (t.includes("12 / 12")) {
      await tour.getByRole("button", { name: "閉じる" }).last().click();
      break;
    }
    if (t.includes("借方(左)に書く")) {
      await page.getByLabel("借方の科目1").fill("現金");
      await page.getByLabel("借方の金額1").fill("100000");
    }
    if (t.includes("貸方(右)に書く")) {
      await page.getByLabel("貸方の科目1").fill("資本金");
      await page.getByLabel("貸方の金額1").fill("100000");
    }
    if (t.includes("「次へ →」を押して")) {
      await page.getByRole("button", { name: "次へ →" }).click();
      continue;
    }
    if (t.includes("「記帳する」を押します")) {
      await page.getByRole("button", { name: "記帳する" }).click();
      continue;
    }
    await tour.getByRole("button", { name: /^(はじめる|次へ)$/ }).last().click();
  }
  await expect(tour).toBeHidden();

  await page.goto("/units/cash-and-deposits/cash-over-and-short");
  const work = page.getByRole("region", { name: "ワークスペース" });
  const next = () => page.getByRole("button", { name: "次へ →" }).click();
  const post = async (d: string, c: string, amount: string) => {
    await work.getByLabel("借方の科目1").fill(d);
    await work.getByLabel("借方の金額1").fill(amount);
    await work.getByLabel("貸方の科目1").fill(c);
    await work.getByLabel("貸方の金額1").fill(amount);
    await work.getByRole("button", { name: "記帳する" }).click();
    await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  };
  await next();
  await post("現金過不足", "現金", "3000");
  await next();
  await work.getByLabel("純資産の予想").selectOption({ label: "減る" });
  await work.getByLabel("費用の予想").selectOption({ label: "増える" });
  await work.getByRole("button", { name: "予想して記帳する" }).click();
  await next();
  await work.getByRole("textbox").first().fill("1000");
  await work.getByRole("textbox").first().press("Enter");
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  await next();
  await post("雑損", "現金過不足", "1000");
  await next();
  await next();
  await post("現金過不足", "雑益", "2000");
  await next();
  const board = page.getByRole("group", { name: "仕分けボード" });
  for (const [a, b] of [["現金", "資産"], ["普通預金", "資産"], ["通信費", "費用"], ["雑損", "費用"]]) {
    await board.getByRole("button", { name: new RegExp("^" + a) }).first().click();
    await board.getByRole("button", { name: new RegExp(b) }).first().click();
  }
  await work.getByRole("button", { name: "確認する" }).click();
  await next();
  await expect(page.getByText("ステップ9 / 9")).toBeVisible();
  // 完了の保存が終わるのを待ってからトップを開く
  await page.waitForLoadState("networkidle");

  await page.goto("/");
  // 進捗の読み込み後にボタンが差し替わるので、行き先が決まるまで待つ
  const first = page.locator("main").getByRole("link").first();
  await expect(first).toHaveText(/次の単元へ: 小切手で払う/, { timeout: 10_000 });
});
