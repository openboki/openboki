import { expect, test, type Page } from "@playwright/test";

// 「掛けで売る、掛けで買う」ステップ3(納品のpredict)で、貸方に書く収益を「減る」と読んだ予想に
// 「借方は常に増加」の誤解が付かず、汎用文だけが出ていた(Issue #691)
async function predictDelivery(page: Page, choices: [string, string][]) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  const next = page.getByRole("button", { name: "次へ →" });
  await page.goto("/units/merchandise/credit-transactions");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  await next.click();
  await work.getByLabel("借方の科目1").fill("仕入");
  await work.getByLabel("借方の金額1").fill("40000");
  await work.getByLabel("貸方の科目1").fill("買掛金");
  await work.getByLabel("貸方の金額1").fill("40000");
  await work.getByRole("button", { name: "記帳する" }).click();
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  await next.click();
  for (const [element, value] of choices) {
    await work.getByLabel(`${element}の予想`, { exact: true }).selectOption({ label: value });
  }
  await work.getByRole("button", { name: "予想して記帳する" }).click();
  const status = page.getByRole("status").filter({ hasText: "もう一歩" });
  await expect(status).toBeVisible();
  return status;
}

test("純資産と収益をどちらも「減る」と予想すると「借方は常に増加」の誤解が出る", async ({ page }) => {
  const status = await predictDelivery(page, [["資産", "増える"], ["負債", "変わらない"], ["純資産", "減る"], ["収益", "減る"], ["費用", "変わらない"]]);
  await expect(status).toContainText("よくある思い込み: 借方は常に増加");
  await expect(status).toContainText("収益は右で増えます");
});

test("収益だけ「減る」と予想しても「借方は常に増加」の誤解が出る", async ({ page }) => {
  const status = await predictDelivery(page, [["資産", "増える"], ["負債", "変わらない"], ["純資産", "増える"], ["収益", "減る"], ["費用", "変わらない"]]);
  await expect(status).toContainText("よくある思い込み: 借方は常に増加");
});

test("対照: 収益「変わらない」では従来どおり「お金を受け取るまで売上ではない」が出る", async ({ page }) => {
  const status = await predictDelivery(page, [["資産", "増える"], ["負債", "変わらない"], ["純資産", "増える"], ["収益", "変わらない"], ["費用", "変わらない"]]);
  await expect(status).toContainText("よくある思い込み: お金を受け取るまで売上ではない");
  await expect(status).not.toContainText("借方は常に増加");
});
