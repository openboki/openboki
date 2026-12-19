import { expect, test, type Page } from "@playwright/test";

// Issue #1064: 返品と運賃で、お店が負担する運賃を立替金にすると、ステップ2・4とも汎用文だけで負担者に触れなかった
type Line = [string, string];

async function fill(page: Page, debit: Line[], credit: Line[]) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  const removable = work.locator("button[aria-label='行を削除']:not([disabled])");
  while ((await removable.count()) > 0) await removable.first().click();
  for (const [side, lines] of [
    ["借方", debit],
    ["貸方", credit],
  ] as const) {
    for (let i = 0; i < lines.length; i++) {
      if (i > 0) await work.getByRole("button", { name: "行を追加" }).nth(side === "借方" ? 0 : 1).click();
      await work.getByLabel(`${side}の科目${i + 1}`).fill(lines[i][0]);
      await work.getByLabel(`${side}の金額${i + 1}`).fill(lines[i][1]);
    }
  }
  await work.getByRole("button", { name: "記帳する" }).click();
}

async function expectBurdenFeedback(page: Page) {
  const wrong = page.getByRole("status").filter({ hasText: "もう一歩" });
  await expect(wrong).toBeVisible();
  await expect(wrong).not.toContainText("結果の表で何が動くはずか");
  await expect(wrong).toContainText("負担");
  await expect(wrong).toContainText("立替金");
}

async function solveAndNext(page: Page, debit: Line[], credit: Line[]) {
  await fill(page, debit, credit);
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  await page.getByRole("button", { name: "次へ →" }).click();
}

test("お店負担の運賃を立替金にすると、ステップ2・4で負担者に触れた説明が付く", async ({ page }) => {
  await page.goto("/units/merchandise/returns-and-costs");
  await page.getByRole("button", { name: "今はしない" }).click();
  await page.getByRole("button", { name: "次へ →" }).click();

  await fill(
    page,
    [
      ["仕入", "50000"],
      ["立替金", "2000"],
    ],
    [
      ["買掛金", "50000"],
      ["現金", "2000"],
    ],
  );
  await expectBurdenFeedback(page);
  await solveAndNext(
    page,
    [["仕入", "52000"]],
    [
      ["買掛金", "50000"],
      ["現金", "2000"],
    ],
  );
  await solveAndNext(page, [["買掛金", "10000"]], [["仕入", "10000"]]);

  await fill(
    page,
    [
      ["売掛金", "30000"],
      ["立替金", "1500"],
    ],
    [
      ["売上", "30000"],
      ["現金", "1500"],
    ],
  );
  await expectBurdenFeedback(page);
});
