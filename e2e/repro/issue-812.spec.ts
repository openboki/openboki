import { expect, test, type Page } from "@playwright/test";

// Issue #812: 期中の売却でスクーターの今年の分を3か月で数えると(−24,000 / 24,000、減価償却費18,000)、
// 説明が「売った後の1月から3月で計算しています」と数えた月を決めつけた(ステップ6・7)。
// 本文の「3か月後の12月31日」が直前の9月30日から10〜12月を数える読み違いを招いていたので、時点の示し方も確かめる
const work = (page: Page) => page.getByRole("region", { name: "ワークスペース" });

type Line = [account: string, amount: string];

async function fillSide(page: Page, side: "借方" | "貸方", lines: Line[]) {
  for (const [i, [account, amount]] of lines.entries()) {
    if (i > 0) await work(page).getByRole("button", { name: "行を追加" }).nth(side === "借方" ? 0 : 1).click();
    await work(page).getByLabel(`${side}の科目${i + 1}`).fill(account);
    await work(page).getByLabel(`${side}の金額${i + 1}`).fill(amount);
  }
}

async function post(page: Page, debit: Line[], credit: Line[]) {
  await fillSide(page, "借方", debit);
  await fillSide(page, "貸方", credit);
  await work(page).getByRole("button", { name: "記帳する" }).click();
}

async function answerCalc(page: Page, value: string) {
  await page.getByRole("button", { name: "次へ →" }).click();
  await work(page).getByPlaceholder(/金額/).fill(value);
  await work(page).getByRole("button", { name: "確認する" }).click();
  await expect(page.getByText("できました", { exact: true })).toBeVisible();
}

async function gotoStep6(page: Page) {
  await page.goto("/units/depreciation/sale-during-period");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  await answerCalc(page, "60000");
  await answerCalc(page, "420000");
  await page.getByRole("button", { name: "次へ →" }).click();
  await expect(page.getByText("ステップ4 / 8")).toBeVisible();
  await post(page, [["現金", "400000"], ["備品減価償却累計額", "240000"], ["減価償却費", "60000"], ["固定資産売却損", "20000"]], [["備品", "720000"]]);
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  await answerCalc(page, "80000");
  await page.getByRole("button", { name: "次へ →" }).click();
  await expect(page.getByText("ステップ6 / 8")).toBeVisible();
}

test("ステップ6: 本文は12月31日を直前の場面からの「3か月後」で示さない", async ({ page }) => {
  await gotoStep6(page);
  const guide = page.getByRole("region", { name: "ガイド" });
  await expect(guide).toContainText("12月31日");
  await expect(guide).not.toContainText("3か月後");
});

test("ステップ6: 3か月で数えた−24,000に、数えた月を決めつけず9か月分だと言う", async ({ page }) => {
  await gotoStep6(page);
  await work(page).getByPlaceholder(/金額/).fill("-24000");
  await work(page).getByRole("button", { name: "確認する" }).click();
  const status = page.getByRole("status").filter({ hasText: "もう一歩" });
  await expect(status).toBeVisible();
  await expect(status).toContainText("9か月");
  await expect(status).not.toContainText("1月から3月");
});

test("ステップ7: 減価償却費18,000で記帳したとき、数えた月を決めつけず9か月分の54,000だと言う", async ({ page }) => {
  await gotoStep6(page);
  await work(page).getByPlaceholder(/金額/).fill("12000");
  await work(page).getByRole("button", { name: "確認する" }).click();
  await expect(page.getByText("できました", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "次へ →" }).click();
  await expect(page.getByText("ステップ7 / 8")).toBeVisible();
  await post(
    page,
    [["未収入金", "210000"], ["車両運搬具減価償却累計額", "108000"], ["減価償却費", "18000"], ["固定資産売却損", "24000"]],
    [["車両運搬具", "360000"]],
  );
  const status = page.getByRole("status").filter({ hasText: "もう一歩" });
  await expect(status).toBeVisible();
  await expect(status).toContainText("9か月分の54,000");
  await expect(status).not.toContainText("1月から3月");
});
