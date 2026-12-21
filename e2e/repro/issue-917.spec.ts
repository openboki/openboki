import { expect, test } from "@playwright/test";

// Issue #917(#918も含む): 最後の課題(ステップ8)が直前の段落で答えを言った4科目の資産・負債の箱分けで、
// 売掛金との区別も手付金と売上の区別も確かめずに終わり、前受金を売上に振り替える仕訳を一度も書かなかった。
// ステップ8を「予約の品を渡した日」の記帳(前受金5,000・売掛金15,000 / 売上20,000)に置き換える
test("商品以外の後払いと手付金の最後の課題が、前受金を売上に振り替える記帳で、誤答に誤解の説明が付く", async ({ page }) => {
  await page.goto("/units/receivables-and-payables/other-receivables-and-payables");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const next = page.getByRole("button", { name: "次へ →" });
  const guide = page.getByRole("region", { name: "ガイド" });
  const work = page.getByRole("region", { name: "ワークスペース" });
  const status = page.getByRole("status").filter({ hasText: /もう一歩|できました/ });
  const done = () => expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  const post = async (d: [string, number][], c: [string, number][]) => {
    const removable = work.locator("button[aria-label='行を削除']:not([disabled])");
    while ((await removable.count()) > 0) await removable.first().click();
    for (const [side, rows] of [["借方", d], ["貸方", c]] as const) {
      await work.getByLabel(`${side}の科目1`).fill("");
      await work.getByLabel(`${side}の金額1`).fill("");
      for (let i = 0; i < rows.length; i++) {
        if (i > 0) await work.getByRole("button", { name: "行を追加" }).nth(side === "借方" ? 0 : 1).click();
        await work.getByLabel(`${side}の科目${i + 1}`).fill(rows[i][0]);
        await work.getByLabel(`${side}の科目${i + 1}`).press("Escape");
        await work.getByLabel(`${side}の金額${i + 1}`).fill(String(rows[i][1]));
      }
    }
    await work.getByRole("button", { name: "記帳する", exact: true }).click();
  };
  const predict = async () => {
    for (const [k, v] of [["資産", "増える"], ["負債", "増える"], ["純資産", "変わらない"], ["収益", "変わらない"], ["費用", "変わらない"]])
      await work.getByLabel(`${k}の予想`, { exact: true }).selectOption({ label: v });
    await work.getByRole("button", { name: "予想して記帳する" }).click();
    await done();
    await next.click();
  };
  await next.click();
  await post([["未収入金", 50000]], [["備品", 50000]]);
  await done();
  await next.click();
  await predict();
  await post([["前払金", 10000]], [["現金", 10000]]);
  await done();
  await next.click();
  await post([["仕入", 40000]], [["前払金", 10000], ["買掛金", 30000]]);
  await done();
  await next.click();
  await predict();
  await page.getByPlaceholder("金額(円)").fill("215000");
  await work.getByRole("button", { name: "確認する" }).click();
  await done();
  await next.click();

  // ステップ8: 箱分けではなく記帳。本文は答えの箱も科目の左右も先に言わない
  await expect(page.getByText(/ステップ8 \/ /)).toBeVisible();
  await expect(guide).not.toContainText("未収入金はお金を、前払金は商品を受け取る権利");
  await expect(guide).not.toContainText("売掛金");
  await expect(guide).toContainText("売上");
  await expect(work.getByRole("group", { name: "仕分けボード" })).toHaveCount(0);
  await expect(work.getByLabel("借方の科目1")).toBeVisible();

  // 前金を売上にしたことにして残額だけを売上にすると、誤解の説明が出る
  await post([["売掛金", 15000]], [["売上", 15000]]);
  await expect(status).toContainText("もう一歩");
  await expect(status).toContainText("よくある思い込み: 手付金を受け取ったら売上");

  // 商品の代金の残りを未収入金にすると、売掛金との区別の誤解が出る
  await post([["前受金", 5000], ["未収入金", 15000]], [["売上", 20000]]);
  await expect(status).toContainText("よくある思い込み: 商品の後払いも未収入金・未払金");

  // 前受金を左で消し、残りを売掛金にすると正解
  await post([["前受金", 5000], ["売掛金", 15000]], [["売上", 20000]]);
  await expect(status).toContainText("できました");
  await expect(status).toContainText("前受金が消えて売上20,000になり");
  const result = page.getByRole("region", { name: "結果" });
  await expect(result.locator("[data-account=sales]")).toContainText("130,000");
  await expect(result.locator("[data-account=cash]")).toContainText("272,000");
  await next.click();
  await expect(page.getByText(/ステップ9 \/ /)).toBeVisible();
});
