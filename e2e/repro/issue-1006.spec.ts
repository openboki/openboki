import { expect, test, type Locator } from "@playwright/test";

// Issue #1006: 細かい支払いを任せるのステップ4の本文が「左に通信費・消耗品費・旅費交通費を1行ずつ、右に小口現金12,500です」と
// 仕訳の左右と科目と金額を先に書き、記帳の課題が写すだけになっていた。
// ステップ2は単元で最初の記帳なので見本として左右を残し、ステップ4は本文から左右と金額を外してヒントへ移す
test("細かい支払いを任せる ステップ4: 本文は左右と金額を言わず、貸方を当座預金にすると誤解の説明が出る", async ({ page }) => {
  await page.goto("/units/cash-and-deposits/petty-cash");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 8000 }).catch(() => {});
  const guide = page.getByRole("region", { name: "ガイド" });
  const ws = page.getByRole("region", { name: "ワークスペース" });
  const status = page.getByRole("status").filter({ hasText: /もう一歩|できました/ });
  const next = () => page.getByRole("button", { name: "次へ →" }).click();
  const fillSide = async (side: "借方" | "貸方", lines: [string, number][]) => {
    for (const [i, [account, amount]] of lines.entries()) {
      if (i > 0) await ws.getByRole("button", { name: "行を追加" }).nth(side === "借方" ? 0 : 1).click();
      const field: Locator = ws.getByLabel(`${side}の科目${i + 1}`);
      await field.fill(account);
      await field.press("Escape");
      await ws.getByLabel(`${side}の金額${i + 1}`).fill(String(amount));
    }
  };
  const expenses: [string, number][] = [["通信費", 4000], ["消耗品費", 6500], ["旅費交通費", 2000]];

  // ステップ2: 単元で最初の記帳は見本として左右を残す
  await next();
  await expect(guide).toContainText("右は小切手なので当座預金です");
  await fillSide("借方", [["小口現金", 30000]]);
  await fillSide("貸方", [["当座預金", 30000]]);
  await ws.getByRole("button", { name: "記帳する", exact: true }).click();
  await expect(status).toContainText("できました");
  await next();
  await expect(page.getByText("ステップ3 / 9")).toBeVisible();
  await next();

  // ステップ4: 本文は何が増えて何が減るかまでで、左右の並べ方と金額を書かない
  await expect(page.getByText("ステップ4 / 9")).toBeVisible();
  await expect(guide).toContainText("費用の科目を分けて記録します");
  await expect(guide).not.toContainText("左に");
  await expect(guide).not.toContainText("右に小口現金12,500");

  // 貸方を当座預金にすると、報告と補給の取り違えの誤解が出る
  await fillSide("借方", expenses);
  await fillSide("貸方", [["当座預金", 12500]]);
  await ws.getByRole("button", { name: "記帳する", exact: true }).click();
  await expect(status).toContainText("もう一歩");
  await expect(status).toContainText("まず小口現金を減らします");
  await expect(status).toContainText("よくある思い込み: 報告のときに当座預金を減らす");

  // 左右と金額はヒントに残る
  await guide.getByRole("button", { name: "ヒントを見る" }).click();
  await expect(guide).toContainText("右に小口現金12,500");

  const credit = ws.getByLabel("貸方の科目1");
  await credit.fill("小口現金");
  await credit.press("Escape");
  await ws.getByRole("button", { name: "記帳する", exact: true }).click();
  await expect(status).toContainText("できました");
  await next();
  await expect(page.getByText("ステップ5 / 9")).toBeVisible();
});
