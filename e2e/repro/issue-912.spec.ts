import { expect, test, type Page } from "@playwright/test";

// Issue #912: 掛け取引で普通預金・現金の代わりに当座預金と書くと、wrong_patternsに当座預金の行が無く汎用文だけが出た。
// 運営者の決定で、当座預金の誤答は3ステップともno_misconceptionにして「後の単元で扱う」個別文を付ける
const URL = "/units/merchandise/credit-transactions";

async function post(page: Page, debit: string, credit: string, amount: string) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  await work.getByLabel("借方の科目1").fill(debit);
  await work.getByLabel("借方の科目1").press("Escape");
  await work.getByLabel("借方の金額1").fill(amount);
  await work.getByLabel("貸方の科目1").fill(credit);
  await work.getByLabel("貸方の科目1").press("Escape");
  await work.getByLabel("貸方の金額1").fill(amount);
  await work.getByRole("button", { name: "記帳する", exact: true }).click();
}

const status = (page: Page) => page.getByRole("status").filter({ hasText: "もう一歩" });

test("掛け取引で当座預金と書く誤答に、後の単元で扱う科目だと説明する個別文が出る", async ({ page }) => {
  await page.goto(URL);
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const next = () => page.getByRole("button", { name: "次へ →" }).click();
  const work = page.getByRole("region", { name: "ワークスペース" });
  await next();

  // ステップ2: 掛けで仕入れたのに右を当座預金にする
  await post(page, "仕入", "当座預金", "40000");
  await expect(status(page)).toContainText("当座預金は後の単元で扱う");
  await expect(status(page)).toContainText("買掛金を書きます");
  await post(page, "仕入", "買掛金", "40000");
  await next();

  // ステップ3・4を正解で進める
  const predict = { 資産: "増える", 負債: "変わらない", 純資産: "増える", 収益: "増える", 費用: "変わらない" };
  for (const [k, v] of Object.entries(predict)) await work.getByLabel(`${k}の予想`, { exact: true }).selectOption({ label: v });
  await work.getByRole("button", { name: "予想して記帳する" }).click();
  await next();
  await work.getByPlaceholder(/金額/).last().fill("20000");
  await work.getByRole("button", { name: "確認する" }).click();
  await next();

  // ステップ5: 普通預金に振り込まれた売掛金の右を当座預金にする
  await post(page, "普通預金", "当座預金", "60000");
  await expect(status(page)).toContainText("当座預金は後の単元で扱う");
  await expect(status(page)).toContainText("右は売掛金です");
  await post(page, "普通預金", "売掛金", "60000");
  await next();

  // ステップ6: 現金で払った買掛金の右を当座預金にする
  await post(page, "買掛金", "当座預金", "40000");
  await expect(status(page)).toContainText("当座預金は後の単元で扱う");
  await expect(status(page)).toContainText("右は現金です");
});
