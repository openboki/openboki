import { expect, test, type Page } from "@playwright/test";

// 「細かい支払いを任せる」で、小切手を振り出した右(ステップ2)と報告の右(ステップ4)を当座預金ではなく普通預金にすると、
// 「使っている科目を見直しましょう」の汎用文だけが出て「よくある思い込み」が付かなかった
const GENERIC = "5つの要素の動きは合っています。使っている科目を見直しましょう。";

type Line = [string, string];

async function fill(page: Page, debit: Line[], credit: Line[]) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  const removable = work.locator("button[aria-label='行を削除']:not([disabled])");
  while ((await removable.count()) > 0) await removable.first().click();
  for (const [side, lines] of [["借方", debit], ["貸方", credit]] as const) {
    for (let i = 0; i < lines.length; i++) {
      if (i > 0) await work.getByRole("button", { name: "行を追加" }).nth(side === "借方" ? 0 : 1).click();
      await work.getByLabel(`${side}の科目${i + 1}`).fill(lines[i][0]);
      await work.getByLabel(`${side}の金額${i + 1}`).fill(lines[i][1]);
    }
  }
  await work.getByRole("button", { name: "記帳する" }).click();
}

test("小口現金の貸方を普通預金にすると「よくある思い込み」が出る", async ({ page }) => {
  await page.goto("/units/cash-and-deposits/petty-cash");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  await page.getByRole("button", { name: "次へ →" }).click();
  const status = page.getByRole("status").filter({ hasText: "もう一歩" });

  await fill(page, [["小口現金", "30000"]], [["普通預金", "30000"]]);
  await expect(status).toBeVisible();
  await expect(status).not.toContainText(GENERIC);
  await expect(status).toContainText("よくある思い込み: 預金はどれも同じ科目");
  await expect(status).toContainText("当座預金");

  await fill(page, [["小口現金", "30000"]], [["当座預金", "30000"]]);
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  await page.getByRole("button", { name: "次へ →" }).click();
  await page.getByRole("button", { name: "次へ →" }).click();

  await fill(page, [["通信費", "4000"], ["消耗品費", "6500"], ["旅費交通費", "2000"]], [["普通預金", "12500"]]);
  await expect(status).toBeVisible();
  await expect(status).not.toContainText(GENERIC);
  await expect(status).toContainText("よくある思い込み: 報告のときに当座預金を減らす");
  await expect(status).toContainText("小口現金");
});
