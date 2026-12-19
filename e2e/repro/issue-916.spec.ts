import { expect, test } from "@playwright/test";

// Issue #916: 商品以外の後払いと手付金で、未収入金・前払金のpost 3つとも本文が仕訳の科目と左右を先に書き、
// 学習者が科目を選ぶ場面が無かった。ステップ2は単元で最初の記帳なので見本として残し、
// ステップ4・5の本文から答えの文を外して、何が増えて何が減るかまでにとどめる(左右と金額はヒントへ)
test("ステップ4・5の本文が答えの科目と左右を先に言わず、用意した誤解に学習者が行き着ける", async ({ page }) => {
  await page.goto("/units/receivables-and-payables/other-receivables-and-payables");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const next = page.getByRole("button", { name: "次へ →" });
  const guide = page.getByRole("region", { name: "ガイド" });
  const work = page.getByRole("region", { name: "ワークスペース" });
  const status = page.getByRole("status").filter({ hasText: /もう一歩|できました/ });
  const post = async (debit: [string, number][], credit: [string, number][]) => {
    for (const [side, rows] of [["借方", debit], ["貸方", credit]] as const) {
      for (let i = 0; i < rows.length; i++) {
        if (i > 0) await work.getByRole("button", { name: "行を追加" }).nth(side === "借方" ? 0 : 1).click();
        await work.getByLabel(`${side}の科目${i + 1}`).fill(rows[i][0]);
        await work.getByLabel(`${side}の科目${i + 1}`).press("Escape");
        await work.getByLabel(`${side}の金額${i + 1}`).fill(String(rows[i][1]));
      }
    }
    await work.getByRole("button", { name: "記帳する", exact: true }).click();
  };

  // ステップ2: 単元で最初の記帳なので、本文に左右の見本を残す
  await next.click();
  await expect(page.getByText(/ステップ2 \//)).toBeVisible();
  await expect(guide).toContainText("左に未収入金、右に備品です");
  await post([["未収入金", 50000]], [["備品", 50000]]);
  await expect(status).toContainText("できました");
  await next.click();

  // ステップ3: 予想の課題
  await expect(page.getByText(/ステップ3 \//)).toBeVisible();
  for (const [k, v] of [["資産", "増える"], ["負債", "増える"], ["純資産", "変わらない"], ["収益", "変わらない"], ["費用", "変わらない"]]) {
    await work.getByLabel(`${k}の予想`, { exact: true }).selectOption({ label: v });
  }
  await work.getByRole("button", { name: "予想して記帳する" }).click();
  await expect(status).toContainText("できました");
  await next.click();

  // ステップ4: 前払金の定義は残し、今日の取引が仕入でないという答えは本文に書かない
  await expect(page.getByText(/ステップ4 \//)).toBeVisible();
  await expect(guide).toContainText("前払金");
  await expect(guide).not.toContainText("仕入ではありません");
  await expect(guide).not.toContainText("払った手付金は「前払金」という資産");
  await post([["仕入", 10000]], [["現金", 10000]]);
  await expect(status).toContainText("もう一歩");
  await expect(status).toContainText("よくある思い込み: 手付金を払ったら仕入");
  await post([["前払金", 10000]], [["現金", 10000]]);
  await expect(status).toContainText("できました");
  await next.click();

  // ステップ5: 仕入の金額、前払金を消す側、残りの代金の科目を本文が先に言わない
  await expect(page.getByText(/ステップ5 \//)).toBeVisible();
  await expect(guide).not.toContainText("仕入40,000を左に");
  await expect(guide).not.toContainText("残りの30,000は買掛金です");
  await expect(guide).not.toContainText("買掛金");
  await post([["仕入", 40000]], [["買掛金", 40000]]);
  await expect(status).toContainText("もう一歩");
  await expect(status).toContainText("よくある思い込み: 手付金を消さずに買掛金を全額にする");
  await post([["仕入", 40000]], [["前払金", 10000], ["買掛金", 30000]]);
  await expect(status).toContainText("できました");
  await next.click();
  await expect(page.getByText(/ステップ6 \//)).toBeVisible();
});
