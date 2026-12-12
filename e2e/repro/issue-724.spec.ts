import { expect, test, type Page } from "@playwright/test";

// Issue #724: お金の動かない振替を貸借逆にすると、誤解「お金が出ていく側を左に書く」が付き、
// 見方が「現金や預金は右に書き」と、この仕訳に出てこないお金の出入りで向きを説明していた
async function post(page: Page, debit: [string, number], credit: [string, number]) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  await work.getByLabel("借方の科目1").fill(debit[0]);
  await work.getByLabel("借方の金額1").fill(String(debit[1]));
  await work.getByLabel("貸方の科目1").fill(credit[0]);
  await work.getByLabel("貸方の金額1").fill(String(credit[1]));
  await page.keyboard.press("Escape");
  await work.getByRole("button", { name: "記帳する" }).click();
}

async function calc(page: Page, value: string) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  await work.getByPlaceholder(/金額/).fill(value);
  await work.getByRole("button", { name: "確認する" }).click();
}

test("期首の商品の振替を貸借逆にすると、足し引きの取り違えが付き、お金の出入りの誤解は付かない", async ({ page }) => {
  const status = page.getByRole("status").filter({ hasText: /もう一歩|できました/ });
  const next = page.getByRole("button", { name: "次へ →" });

  await page.goto("/units/merchandise/cost-of-goods-sold");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 15000 }).catch(() => {});
  await next.click();
  await calc(page, "125000");
  await expect(status).toContainText("できました");
  await next.click();

  // ステップ3: 繰越商品 / 仕入(売れ残りを取り出す向き)
  await post(page, ["繰越商品", 15000], ["仕入", 15000]);
  await expect(status).toContainText("もう一歩");
  await expect(status).toContainText("売れ残りを取り出すときの向き");
  await expect(status).toContainText("よくある思い込み: 期首の商品と売れ残りの足し引きを取り違える");
  await expect(status).not.toContainText("お金が出ていく側を左に書く");
  await expect(status).not.toContainText("現金や預金は右に書き");
});

test("原因不明の不足を雑損へ振り替える仕訳を貸借逆にすると、個別の説明だけが出て誤解は付かない", async ({ page }) => {
  const work = page.getByRole("region", { name: "ワークスペース" });
  const status = page.getByRole("status").filter({ hasText: /もう一歩|できました/ });
  const next = page.getByRole("button", { name: "次へ →" });

  await page.goto("/units/cash-and-deposits/cash-over-and-short");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 15000 }).catch(() => {});
  await next.click();
  await post(page, ["現金過不足", 3000], ["現金", 3000]);
  await expect(status).toContainText("できました");
  await next.click();
  await work.getByLabel("純資産の予想").selectOption("減る");
  await work.getByLabel("費用の予想").selectOption("増える");
  await work.getByRole("button", { name: "予想して記帳する" }).click();
  await expect(status).toContainText("できました");
  await next.click();
  await calc(page, "1000");
  await expect(status).toContainText("できました");
  await next.click();

  // ステップ5: 現金過不足 / 雑損
  await post(page, ["現金過不足", 1000], ["雑損", 1000]);
  await expect(status).toContainText("もう一歩");
  await expect(status).toContainText("現金過不足を消すので右");
  await expect(status).not.toContainText("よくある思い込み");
});
