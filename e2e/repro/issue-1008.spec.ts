import { expect, test, type Locator } from "@playwright/test";

// Issue #1008: 細かい支払いを任せるのステップ5は、定額に戻す理由が「一目で分かります」の1文だけで、
// 手元の残り + 報告の合計 = 定額という関係と、合わなければ食い違いに気づけることが本文に無かった。
// 予想の課題はそのまま残し、本文に数字で示す(運営者の決定、2026-12-19)
test("細かい支払いを任せる ステップ5: 手元の残りと報告の合計を足すと定額に戻ることを本文で示し、予想は資産の中の移動のまま", async ({ page }) => {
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
  const post = async (debit: [string, number][], credit: [string, number][]) => {
    await fillSide("借方", debit);
    await fillSide("貸方", credit);
    await ws.getByRole("button", { name: "記帳する", exact: true }).click();
  };

  await next();
  await post([["小口現金", 30000]], [["当座預金", 30000]]);
  await expect(status).toContainText("できました");
  await next();
  await next();
  await post([["通信費", 4000], ["消耗品費", 6500], ["旅費交通費", 2000]], [["小口現金", 12500]]);
  await expect(status).toContainText("できました");
  await next();

  // ステップ5の本文: 補給額 = 報告の合計、手元の残り + 報告の合計 = 定額、合わなければ食い違い
  await expect(page.getByText("ステップ5 / 9")).toBeVisible();
  await expect(guide).toContainText("報告の合計と同じ12,500円を小切手で補給して");
  await expect(guide).toContainText("手元に残った17,500円と報告の合計12,500円を足すと、渡した30,000円にちょうど戻ります。");
  await expect(guide).toContainText("30,000円にならなければどこかで食い違いがあると分かります。");
  await expect(guide).not.toContainText("一目で分かります");

  // 課題は予想のまま。資産の中の移動なので5つとも変わらない
  for (const k of ["資産", "負債", "純資産", "収益", "費用"]) await ws.getByLabel(`${k}の予想`, { exact: true }).selectOption({ label: "変わらない" });
  await ws.getByRole("button", { name: "予想して記帳する" }).click();
  await expect(status).toContainText("できました");
  await expect(status).toContainText("資産の中でお金が移動しただけです。");
});
