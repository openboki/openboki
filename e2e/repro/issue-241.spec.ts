import { expect, test, type Page } from "@playwright/test";

// Issue #241: 「掛けで売る、掛けで買う」の要点に関わる誤答に、なぜ違うかの説明が無く汎用文だけが出ていた
const GENERIC = "結果の表で何が動くはずかを考えて";
const PREDICT_GENERIC = "予想と実際の動きが違いました";
const CALC_GENERIC = "計算の式と、使う数字をもう一度確かめましょう";

async function open(page: Page) {
  await page.goto("/units/merchandise/credit-transactions");
  const later = page.getByRole("button", { name: "今はしない" });
  await later.click({ timeout: 8000 }).catch(() => {});
}
async function fill(page: Page, debit: string, credit: string, amount: number) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  await work.getByLabel("借方の科目1").fill(debit);
  await work.getByLabel("借方の金額1").fill(String(amount));
  await work.getByLabel("貸方の科目1").fill(credit);
  await work.getByLabel("貸方の金額1").fill(String(amount));
  await work.getByRole("button", { name: "記帳する" }).click();
}
const nextBtn = (page: Page) => page.getByRole("button", { name: "次へ →" }).first();
async function dismissNotes(page: Page) {
  for (const b of await page.getByRole("button", { name: "わかった" }).all()) await b.click().catch(() => {});
}
async function toStep(page: Page, n: number) {
  await expect(page.getByText(`ステップ${n} / 8`)).toBeVisible();
  await dismissNotes(page);
}
async function predict(page: Page, values: Record<string, string>) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  for (const [k, v] of Object.entries(values)) await work.getByLabel(`${k}の予想`, { exact: true }).selectOption({ label: v });
  await work.getByRole("button", { name: "予想して記帳する" }).click();
}
const status = (page: Page) => page.getByRole("status").filter({ hasText: "もう一歩" });

for (const [label, wrong] of [
  ["資産が減る", { 資産: "減る", 負債: "変わらない", 純資産: "増える", 収益: "増える", 費用: "変わらない" }],
  ["費用が増える", { 資産: "増える", 負債: "変わらない", 純資産: "増える", 収益: "増える", 費用: "増える" }],
] as [string, Record<string, string>][]) {
  test(`予想で「${label}」を選ぶと、なぜ違うかの説明が出る`, async ({ page }) => {
    await open(page);
    await nextBtn(page).click();
    await toStep(page, 2);
    await fill(page, "仕入", "買掛金", 40000);
    await expect(page.getByText("できました", { exact: true })).toBeVisible();
    await nextBtn(page).click();
    await toStep(page, 3);
    await predict(page, wrong);
    await expect(status(page)).toBeVisible();
    await expect(status(page)).not.toContainText(PREDICT_GENERIC);
  });
}

test("仕訳と計算の誤答に、なぜ違うかの説明が出る", async ({ page }) => {
  await open(page);
  await nextBtn(page).click();
  await toStep(page, 2);
  await fill(page, "仕入", "売上", 40000);
  await expect(status(page)).toBeVisible();
  await expect.soft(status(page), "ステップ2仕入/売上").not.toContainText(GENERIC);
  await fill(page, "仕入", "買掛金", 40000);
  await expect(page.getByText("できました", { exact: true })).toBeVisible();
  await nextBtn(page).click();
  await toStep(page, 3);
  await predict(page, { 資産: "増える", 負債: "変わらない", 純資産: "増える", 収益: "増える", 費用: "変わらない" });
  await expect(page.getByText("できました", { exact: true })).toBeVisible();
  await nextBtn(page).click();
  await toStep(page, 4);
  const work = page.getByRole("region", { name: "ワークスペース" });
  const amount = page.getByPlaceholder("金額(円)");
  for (const v of ["120000", "40000"]) {
    await amount.fill(v);
    await work.getByRole("button", { name: "確認する" }).click();
    await expect(status(page)).toBeVisible();
    await page.waitForTimeout(300);
    await expect.soft(status(page), `ステップ4 ${v}`).not.toContainText(CALC_GENERIC);
  }
  await amount.fill("20000");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(page.getByText("できました", { exact: true })).toBeVisible();
  await nextBtn(page).click();
  await toStep(page, 5);
  await fill(page, "当座預金", "売掛金", 60000);
  await expect(status(page)).toBeVisible();
  await expect.soft(status(page), "ステップ5当座預金/売掛金").not.toContainText(GENERIC);
  await fill(page, "普通預金", "売掛金", 60000);
  await expect(page.getByText("できました", { exact: true })).toBeVisible();
  await nextBtn(page).click();
  await toStep(page, 6);
  for (const [d, c] of [["買掛金", "普通預金"], ["買掛金", "売掛金"], ["買掛金", "仕入"], ["未払金", "現金"], ["借入金", "現金"]]) {
    await fill(page, d, c, 40000);
    await expect(status(page)).toBeVisible();
    await page.waitForTimeout(300);
    await expect.soft(status(page), `ステップ6 ${d}/${c}`).not.toContainText(GENERIC);
  }
  await fill(page, "買掛金", "現金", 40000);
  await expect(page.getByText("できました", { exact: true })).toBeVisible();
  await nextBtn(page).click();
  await toStep(page, 7);
  // ステップ7は箱分けから記帳に置き換わった(Issue #1001)。受け取る権利を買掛金に書くと取り違えの誤解が付く
  const addLine = (side: "借方" | "貸方") => work.getByRole("button", { name: "行を追加" }).nth(side === "借方" ? 0 : 1).click();
  const fillLine = async (side: "借方" | "貸方", n: number, account: string, amount: number) => {
    await work.getByLabel(`${side}の科目${n}`).fill(account);
    await work.getByLabel(`${side}の金額${n}`).fill(String(amount));
  };
  await addLine("借方");
  await addLine("貸方");
  await fillLine("借方", 1, "買掛金", 30000);
  await fillLine("借方", 2, "普通預金", 30000);
  await fillLine("貸方", 1, "売上", 30000);
  await fillLine("貸方", 2, "買掛金", 30000);
  await page.keyboard.press("Escape");
  await work.getByRole("button", { name: "記帳する" }).click();
  await expect(status(page)).toBeVisible();
  await expect.soft(page.getByText("よくある思い込み: 売掛金と買掛金の取り違え"), "ステップ7売掛金を買掛金に").toBeVisible();
  await fillLine("借方", 1, "売掛金", 30000);
  await fillLine("貸方", 2, "売掛金", 30000);
  await page.keyboard.press("Escape");
  await work.getByRole("button", { name: "記帳する" }).click();
  await expect(page.getByText("できました", { exact: true })).toBeVisible();
});
