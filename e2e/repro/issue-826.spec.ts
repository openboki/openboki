import { expect, test, type Page } from "@playwright/test";

// 影響計算は変えず(現金過不足は資産の側で数える。#258の決定を維持)、振り替えのステップ3・5・6の本文で
// 「仮に資産の側に置いていた現金過不足が費用・収益に確定するので、資産の合計はこのとき動く」と読み方を断る(Issue #826)

const work = (page: Page) => page.getByRole("region", { name: "ワークスペース" });
const guide = (page: Page) => page.getByRole("region", { name: "ガイド" });
const next = (page: Page) => page.getByRole("button", { name: "次へ →" }).click();

async function post(page: Page, debit: string, credit: string, amount: number) {
  await work(page).getByLabel("借方の科目1").fill(debit);
  await work(page).getByLabel("借方の金額1").fill(String(amount));
  await work(page).getByLabel("貸方の科目1").fill(credit);
  await work(page).getByLabel("貸方の金額1").fill(String(amount));
  await work(page).getByRole("button", { name: "記帳する", exact: true }).click();
  await expect(page.getByRole("status").getByText("できました")).toBeVisible();
}

test("振り替えのステップの本文が、資産の増減を仮に資産の側で数えた現金過不足の確定として読めるように断る", async ({ page }) => {
  await page.goto("/units/cash-and-deposits/cash-over-and-short");
  await page.getByRole("button", { name: "今はしない" }).click();
  await next(page);
  await post(page, "現金過不足", "現金", 3000);
  await next(page);

  // ステップ3: 通信費への振り替え。お金は動かないが、表示には資産 −2,000が出る理由を本文が先に断る
  await expect(guide(page).getByText("資産が2,000減ったと出ます")).toBeVisible();
  await work(page).getByLabel("費用の予想", { exact: true }).selectOption({ label: "増える" });
  await work(page).getByLabel("純資産の予想", { exact: true }).selectOption({ label: "減る" });
  await work(page).getByRole("button", { name: "予想して記帳する" }).click();
  await expect(page.getByRole("status").getByText("仮に資産の側で数えていた現金過不足が減ったからで")).toBeVisible();
  await next(page);
  await work(page).getByPlaceholder("金額(円)").fill("1000");
  await work(page).getByRole("button", { name: "確認する" }).click();
  await next(page);

  // ステップ5: 雑損への振り替え。資産の減りの読み方を本文と成功文で断る(本文の金額は#982で伏せた)
  await expect(guide(page).getByText("記帳のあとに出る資産の減りも通信費のときと同じで")).toBeVisible();
  await post(page, "雑損", "現金過不足", 1000);
  await expect(page.getByRole("status").getByText("資産 −1,000は、仮に資産の側で数えていた現金過不足が消えた分で")).toBeVisible();
  await next(page);

  // ステップ6: 仕訳ブロックのチップは従来どおり(1つ目は資産 ±0、2つ目は資産 +2,000)で、本文がその読み方を断る
  const totals = guide(page).getByText(/借方合計2,000/);
  await expect(totals).toHaveCount(2);
  const chips = await totals.evaluateAll((els) =>
    els.map((e) => e.closest("div")?.parentElement?.innerText.replace(/\s+/g, " ") ?? ""),
  );
  expect(chips[0]).toContain("資産 ±0");
  expect(chips[1]).toContain("資産 +2,000");
  expect(chips[1]).toContain("収益 +2,000");
  await expect(guide(page).getByText("仕訳の下の増減は資産 ±0と出ます")).toBeVisible();
  await expect(guide(page).getByText("この仕訳の増減は資産 +2,000・収益 +2,000と出ます")).toBeVisible();
});
