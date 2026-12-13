import { expect, test, type Page } from "@playwright/test";

// Issue #903: 預り金を前受金、立て替えた送料を旅費交通費、未収入金の回収を未払金・雑益と書くと、
// 同じ単元の隣の科目では付く誤解が付かず汎用文だけが出た(預かったお金、仮のお金 ステップ2・4・8)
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
    4: () => fill(page, [["立替金", "2000"]], [["現金", "2000"]]),
    5: () => fill(page, [["仮払金", "20000"]], [["現金", "20000"]]),
    6: () => fill(page, [["旅費交通費", "18000"], ["現金", "2000"]], [["仮払金", "20000"]]),
    7: () => predict(page, ["増える", "増える", "変わらない", "変わらない", "変わらない"]),
  };
  await next();
  for (let s = 2; s < step; s++) {
    await solve[s]();
    if (s !== 3 && s !== 7) await expect(done).toBeVisible();
    await next();
  }
}

async function expectMisconception(page: Page, title: string) {
  const wrong = page.getByRole("status").filter({ hasText: "もう一歩" });
  await expect(wrong).toBeVisible();
  await expect(wrong).toContainText(`よくある思い込み: ${title}`);
  await expect(wrong).not.toContainText(GENERIC);
}

test("預り金を前受金、立替金を旅費交通費と書くと誤解の説明が出る(ステップ2・4)", async ({ page }) => {
  await goToStep(page, 2);
  await fill(page, [["給料", "100000"]], [["普通預金", "97000"], ["前受金", "3000"]]);
  await expectMisconception(page, "預かったお金の科目を取り違える");
  await fill(page, [["給料", "100000"]], [["普通預金", "97000"], ["預り金", "3000"]]);
  await page.getByRole("button", { name: "次へ →" }).click();
  await predict(page, ["減る", "減る", "変わらない", "変わらない", "変わらない"]);
  await page.getByRole("button", { name: "次へ →" }).click();
  await fill(page, [["旅費交通費", "2000"]], [["現金", "2000"]]);
  await expectMisconception(page, "立て替えたお金は費用");
});

test("未収入金の回収を未払金・雑益と書くと誤解の説明が出る(ステップ8)", async ({ page }) => {
  await goToStep(page, 8);
  await fill(page, [["仮受金", "50000"]], [["未払金", "50000"]]);
  await expectMisconception(page, "未収入金と未払金の取り違え");
  await fill(page, [["仮受金", "50000"]], [["雑益", "50000"]]);
  await expectMisconception(page, "回収した代金は収益");
});
