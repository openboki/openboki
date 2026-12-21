import { expect, test, type Page } from "@playwright/test";

// Issue #1185: 約束を紙にするのステップ8で「売上、小切手を受取」を受取手形に入れると、
// 誤解が「受け取った小切手は後で受け取る権利」(小切手を売掛金で書く誤解)になり、箱に無い売掛金の話が出ていた。
// 「仕入、小切手を振出」を支払手形に入れたときも、引き落とし日の誤解が出て、手形と取り違えた誤りを言い当てていなかった。
// どちらも「小切手を手形と同じに扱う」誤解(お金に換わる日の違い)が付くことを固定する
const UNIT = "/units/receivables-and-payables/promissory-notes";

async function post(page: Page, debit: string, credit: string, amount: number) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  await work.getByLabel("借方の科目1").fill(debit);
  await work.getByLabel("借方の金額1").fill(String(amount));
  await work.getByLabel("貸方の科目1").fill(credit);
  await work.getByLabel("貸方の金額1").fill(String(amount));
  await work.getByRole("button", { name: /^(予想して)?記帳する$/ }).click();
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
}

// ステップ2〜7を正解で進めてステップ8の仕分けボードまで行く
async function reachClassify(page: Page) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  const next = () => page.getByRole("button", { name: "次へ →" }).click();
  await page.goto(UNIT);
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  await next();
  await post(page, "買掛金", "支払手形", 30000);
  await next();
  await work.getByPlaceholder(/金額/).fill("210000");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  await next();
  for (const [element, change] of [
    ["資産", "減る"],
    ["負債", "減る"],
    ["費用", "変わらない"],
  ]) {
    await work.getByLabel(`${element}の予想`).selectOption({ label: change });
  }
  await work.getByRole("button", { name: "予想して記帳する" }).click();
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  await next();
  await post(page, "仕入", "支払手形", 20000);
  await next();
  await post(page, "受取手形", "売上", 60000);
  await next();
  await post(page, "当座預金", "受取手形", 60000);
  await next();
}

const CORRECT: Record<string, string> = {
  "仕入、手形を振出": "支払手形",
  "仕入、月末に払う": "買掛金",
  "仕入、小切手を振出": "当座預金",
  "売上、手形を受取": "受取手形",
  "売上、小切手を受取": "現金",
  "買掛金を手形で払う": "支払手形",
};

// 1つだけ指定の箱に入れ、ほかは正しい箱に入れて確認する
async function classifyWithOneWrong(page: Page, wrongItem: string, wrongBox: string) {
  const board = page.getByRole("group", { name: "仕分けボード" });
  for (const [item, box] of Object.entries(CORRECT)) {
    await board.getByRole("button", { name: item, exact: true }).click();
    await board.getByRole("button", { name: `${item === wrongItem ? wrongBox : box} ← ここに入れる` }).click();
  }
  await page.getByRole("button", { name: "確認する" }).click();
  const status = page.getByRole("status").filter({ hasText: "もう一歩" });
  await expect(status).toBeVisible();
  return status;
}

test("小切手の売上を受取手形に入れると、売掛金ではなく小切手と手形の違いを説明する", async ({ page }) => {
  await reachClassify(page);
  const status = await classifyWithOneWrong(page, "売上、小切手を受取", "受取手形");
  await expect(status).toContainText("よくある思い込み: 小切手を手形と同じに扱う");
  await expect(status).toContainText("満期日");
  await expect(status).not.toContainText("売掛金");
});

test("小切手の仕入を支払手形に入れると、引き落とし日ではなく小切手と手形の違いを説明する", async ({ page }) => {
  await reachClassify(page);
  const status = await classifyWithOneWrong(page, "仕入、小切手を振出", "支払手形");
  await expect(status).toContainText("よくある思い込み: 小切手を手形と同じに扱う");
  await expect(status).toContainText("満期日");
  await expect(status).not.toContainText("引き落とされ");
});
