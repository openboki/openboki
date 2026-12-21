import { expect, test, type Page } from "@playwright/test";

type Line = [string, number];
async function post(page: Page, debit: Line[], credit: Line[]) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  for (const [side, lines] of [["借方", debit], ["貸方", credit]] as const) {
    for (let i = 0; i < lines.length; i++) {
      if (i > 0 && (await work.getByLabel(`${side}の科目${i + 1}`).count()) === 0) {
        await work.getByRole("button", { name: "行を追加" }).nth(side === "借方" ? 0 : 1).click();
      }
      await work.getByLabel(`${side}の科目${i + 1}`).fill(lines[i][0]);
      await work.getByLabel(`${side}の金額${i + 1}`).fill(String(lines[i][1]));
    }
  }
  await page.keyboard.press("Escape");
  await work.getByRole("button", { name: "記帳する", exact: true }).click();
}

async function predict(page: Page, picks: Record<string, string>) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  for (const [name, label] of Object.entries(picks)) await work.getByLabel(`${name}の予想`, { exact: true }).selectOption({ label });
  await work.getByRole("button", { name: "予想して記帳する" }).click();
}

// Issue #1221: ステップ8で、利息を今回返す100,000円に対して計算した支払利息500を記帳すると、
// 汎用文「金額をもう一度確かめましょう」だけが出て、残っている元本200,000円で計算し直す案内が無かった
test("貸したお金、借りたお金 ステップ8: 返す100,000に対する利息500に、残っている元本200,000で計算し直す案内が出る", async ({ page }) => {
  await page.goto("/units/receivables-and-payables/loans");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const next = page.getByRole("button", { name: "次へ →" });
  const work = page.getByRole("region", { name: "ワークスペース" });
  const status = page.getByRole("status").filter({ hasText: /もう一歩|できました/ });

  // ステップ2〜7を正答してステップ8へ
  await next.click();
  await post(page, [["貸付金", 100000]], [["普通預金", 100000]]);
  await expect(status).toContainText("できました");
  await next.click();
  await predict(page, { 資産: "増える", 負債: "変わらない", 純資産: "増える", 収益: "増える", 費用: "変わらない" });
  await expect(status).toContainText("できました");
  await next.click();
  await post(page, [["支払利息", 3000]], [["普通預金", 3000]]);
  await expect(status).toContainText("できました");
  await next.click();
  await work.getByPlaceholder("金額(円)").fill("1500");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(status).toContainText("できました");
  await next.click();
  await post(page, [["普通預金", 100000]], [["貸付金", 100000]]);
  await expect(status).toContainText("できました");
  await next.click();
  await predict(page, { 資産: "減る", 負債: "減る", 純資産: "変わらない", 収益: "変わらない", 費用: "変わらない" });
  await expect(status).toContainText("できました");
  await next.click();
  await expect(page.getByText(/ステップ8 \//)).toBeVisible();

  // 返す100,000 × 2% × 3/12 = 500を利息にすると、汎用文ではなく元本の取り違えの説明が出る
  await post(page, [["借入金", 100000], ["支払利息", 500]], [["普通預金", 100500]]);
  await expect(status).toContainText("もう一歩");
  await expect(status).not.toContainText("金額をもう一度確かめましょう");
  await expect(status).toContainText("100,000円に対する利息");
  await expect(status).toContainText("200,000 × 2% × 3/12");
});
