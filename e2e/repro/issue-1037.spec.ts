import { expect, test, type Page } from "@playwright/test";

// 売掛金が回収できないで、ステップ3の本文が予想の前に「売上は取り消しません」と答えを言い、
// ステップ4の正解文が売上を取り消す書き方でも「この結果になります」とだけ言っていた(ステップ3・4、Issue #1037)
const URL = "/units/bad-debts/bad-debt-loss";

async function openStep3(page: Page) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  const next = () => page.getByRole("button", { name: "次へ →" }).click();
  await page.goto(URL);
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  await next();
  await work.getByLabel("借方の科目1").fill("売掛金");
  await work.getByLabel("借方の科目1").press("Escape");
  await work.getByLabel("借方の金額1").fill("30000");
  await work.getByLabel("貸方の科目1").fill("売上");
  await work.getByLabel("貸方の科目1").press("Escape");
  await work.getByLabel("貸方の金額1").fill("30000");
  await work.getByRole("button", { name: "記帳する", exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  await next();
}

// 予想は誤答でも記帳まで進むので、1回しか試せない
async function predict(page: Page, values: string[]) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  const names = ["資産", "負債", "純資産", "収益", "費用"];
  for (let i = 0; i < 5; i++) await work.getByLabel(`${names[i]}の予想`, { exact: true }).selectOption({ label: values[i] });
  await work.getByRole("button", { name: "予想して記帳する" }).click();
}

test("ステップ3の本文は答えを言わず、収益を「減る」と予想すると誤解の説明が付き、ステップ4の正解文は売上高の違いを言う", async ({ page }) => {
  const guide = page.getByRole("region", { name: "ガイド" });
  const work = page.getByRole("region", { name: "ワークスペース" });
  const done = page.getByRole("status").filter({ hasText: "できました" });
  await openStep3(page);

  await expect(guide).toContainText("貸倒損失");
  await expect(guide).not.toContainText("売上は取り消しません");

  await predict(page, ["減る", "変わらない", "減る", "減る", "増える"]);
  const wrong = page.getByRole("status").filter({ hasText: "もう一歩" });
  await expect(wrong).toBeVisible();
  await expect(wrong).toContainText("よくある思い込み: 貸倒れは売上の取り消し");
  await expect(wrong).toContainText("売った事実は変わらない");
  await page.getByRole("button", { name: "次へ →" }).click();

  // ステップ4: 取り消してももうけは同じだが、売上高が変わると言う
  await work.getByPlaceholder("金額(円)").fill("-18000");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(done).toBeVisible();
  await expect(done).not.toContainText("この結果になります");
  await expect(done).toContainText("売上高が30,000減り");
});

test("ステップ3を正しく予想すると、成功文が売上を取り消さない理由を説明する", async ({ page }) => {
  await openStep3(page);
  await predict(page, ["減る", "変わらない", "減る", "変わらない", "増える"]);
  const done = page.getByRole("status").filter({ hasText: "できました" });
  await expect(done).toBeVisible();
  await expect(done).toContainText("売った事実は変わらず");
});
