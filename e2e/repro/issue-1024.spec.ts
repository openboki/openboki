import { expect, test, type Page } from "@playwright/test";

// 小切手で払うで、単元が持つ誤解で説明できる誤答に汎用文しか出なかった(ステップ3・4・5・6、Issue #1024)
const URL = "/units/cash-and-deposits/checking-account";
const GENERIC = /予想と実際の動きが違いました|まだ合っていません。/;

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

async function expectMisconception(page: Page, title: string) {
  const wrong = page.getByRole("status").filter({ hasText: "もう一歩" });
  await expect(wrong).toBeVisible();
  await expect(wrong).toContainText(`よくある思い込み: ${title}`);
  await expect(wrong).not.toContainText(GENERIC);
}

test("小切手で払うの誤答に、単元が持つ誤解が付く(ステップ3・4・5・6)", async ({ page }) => {
  const next = () => page.getByRole("button", { name: "次へ →" }).click();
  const done = page.getByRole("status").filter({ hasText: "できました" });
  await page.goto(URL);
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  await next();
  await fill(page, [["当座預金", "200000"]], [["普通預金", "200000"]]);
  await expect(done).toBeVisible();
  await next();

  await predict(page, ["減る", "減る", "減る", "変わらない", "変わらない"]);
  await expectMisconception(page, "お金を払うと元手が減る");
  await next();

  await fill(page, [["仕入", "25000"]], [["未払金", "25000"]]);
  await expectMisconception(page, "小切手を渡しても支払いは済んでいない");
  await fill(page, [["仕入", "25000"]], [["当座預金", "25000"]]);
  await expect(done).toBeVisible();
  await next();

  await fill(page, [["当座借越", "30000"]], [["売上", "30000"]]);
  await expectMisconception(page, "当座借越も預金の仲間");
  await fill(page, [["現金", "30000"]], [["売上", "30000"]]);
  await expect(done).toBeVisible();
  await next();

  const work = page.getByRole("region", { name: "ワークスペース" });
  await work.getByPlaceholder(/金額/).fill("200000");
  await work.getByRole("button", { name: "確認する" }).click();
  await expectMisconception(page, "引き落とされるまで当座預金は減らない");
});
