import { expect, test, type Page } from "@playwright/test";

// 立て替え・仮払い・精算の現金を普通預金と書くと、汎用文だけで、ステップ2で付く誤解「現金と普通預金の取り違え」が付かなかった(預かったお金、仮のお金 ステップ4・5・6)
const URL = "/units/receivables-and-payables/temporary-and-deposits";
const GENERIC = /5つの要素の動きは合っています|まだ合っていません。結果の表で/;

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

async function predict(page: Page, values: string[]) {
  const names = ["資産", "負債", "純資産", "収益", "費用"];
  for (let i = 0; i < 5; i++) await page.getByLabel(`${names[i]}の予想`, { exact: true }).selectOption({ label: values[i] });
  await page.getByRole("button", { name: "予想して記帳する" }).click();
}

/** ステップ2から正解を入れて、stepの番号まで進める。 */
async function goToStep(page: Page, step: number) {
  await page.goto(URL);
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const next = () => page.getByRole("button", { name: "次へ →" }).click();
  const done = page.getByRole("status").filter({ hasText: "できました" });
  const solve: Record<number, () => Promise<void>> = {
    2: () => fill(page, [["給料", "100000"]], [["普通預金", "97000"], ["預り金", "3000"]]),
    3: () => predict(page, ["減る", "減る", "変わらない", "変わらない", "変わらない"]),
  };
  await next();
  for (let s = 2; s < step; s++) {
    await solve[s]();
    if (s !== 3) await expect(done).toBeVisible();
    await next();
  }
}

async function expectMisconception(page: Page, title: string) {
  const wrong = page.getByRole("status").filter({ hasText: "もう一歩" });
  await expect(wrong).toBeVisible();
  await expect(wrong).toContainText(`よくある思い込み: ${title}`);
  await expect(wrong).not.toContainText(GENERIC);
}

test("現金を普通預金と書くと、ステップ2と同じ「現金と普通預金の取り違え」が付く(ステップ4・5・6)", async ({ page }) => {
  await goToStep(page, 4);
  await fill(page, [["立替金", "2000"]], [["普通預金", "2000"]]);
  await expectMisconception(page, "現金と普通預金の取り違え");
  await fill(page, [["立替金", "2000"]], [["現金", "2000"]]);
  await page.getByRole("button", { name: "次へ →" }).click();
  await fill(page, [["仮払金", "20000"]], [["普通預金", "20000"]]);
  await expectMisconception(page, "現金と普通預金の取り違え");
  await fill(page, [["仮払金", "20000"]], [["現金", "20000"]]);
  await page.getByRole("button", { name: "次へ →" }).click();
  await fill(page, [["旅費交通費", "18000"], ["普通預金", "2000"]], [["仮払金", "20000"]]);
  await expectMisconception(page, "現金と普通預金の取り違え");
});
