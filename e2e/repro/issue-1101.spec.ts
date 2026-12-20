import { type Page, expect, test } from "@playwright/test";

// Issue #1101: 航海の儲けと複式の発見のステップ7(もうけを元手に移す)の本文が
// 「左に「胡椒(アレクサンドリア航海)30」、右に「元手30」です」と答えを書き、学習者は写すだけで通れた。
// ステップ4は仕訳帳に初めて書く見本として左右を残し、ステップ7は本文から左右を外して
// 「残っている側の反対側に書いて消す」規則を本文で教える

async function fill(work: ReturnType<Page["getByRole"]>, side: "借方" | "貸方", account: string, amount: string) {
  await work.getByLabel(`${side}の科目1`).fill(account);
  await work.getByLabel(`${side}の科目1`).press("Escape");
  await work.getByLabel(`${side}の金額1`).fill(amount);
}

test("ステップ7の本文が左右を先に言わず、残っている側に書くと誤解が付き、反対側に書くと閉じる", async ({ page }) => {
  const guide = page.getByRole("region", { name: "ガイド" });
  const work = page.getByRole("region", { name: "ワークスペース" });
  const next = page.getByRole("button", { name: "次へ →" });
  const status = page.getByRole("status").filter({ hasText: /もう一歩|できました/ });
  await page.goto("/units/birth-of-double-entry/venture-profit-and-double-entry");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});

  // ステップ2: もうけの計算
  await next.click();
  await work.getByPlaceholder(/金額/).fill("30");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(status).toContainText("できました");
  await next.click();

  // ステップ4: 最初の記帳は本文が左右を見本として書く
  await next.click();
  await expect(page.getByText("ステップ4 / 9")).toBeVisible();
  await expect(guide).toContainText("左に「ジョヴァンニ60」、右に「胡椒(アレクサンドリア航海)60」");
  await fill(work, "借方", "ジョヴァンニ", "60");
  await fill(work, "貸方", "胡椒(アレクサンドリア航海)", "60");
  await work.getByRole("button", { name: "記帳する", exact: true }).click();
  await expect(status).toContainText("できました");
  await next.click();

  // ステップ6: 写し忘れた行を直す
  await next.click();
  await expect(page.getByText("ステップ6 / 9")).toBeVisible();
  await work.getByRole("radio").nth(2).check();
  await fill(work, "借方", "ジョヴァンニ", "50");
  await fill(work, "貸方", "ワイン(クレタ航海)", "50");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(status).toContainText("できました");
  await next.click();

  // ステップ7: 本文は残高と規則だけで、答えの左右と額は書かない
  await expect(page.getByText("ステップ7 / 9")).toBeVisible();
  await expect(guide).not.toContainText("左に「胡椒(アレクサンドリア航海)30」、右に「元手30」");
  await expect(guide).toContainText("右に30残っています");
  await expect(guide).toContainText("反対側");

  // 残っている右にもう一度書くと、移す側を取り違える誤解が付く
  await fill(work, "借方", "元手", "30");
  await fill(work, "貸方", "胡椒(アレクサンドリア航海)", "30");
  await work.getByRole("button", { name: "記帳する", exact: true }).click();
  await expect(status).toContainText("もう一歩");
  await expect(status).toContainText("反対の左に30を書き");
  await expect(status).toContainText("よくある思い込み: 残高を移す側を取り違える");

  // 反対の左に書いて消し、元手の右へ移すと閉じる
  await fill(work, "借方", "胡椒(アレクサンドリア航海)", "30");
  await fill(work, "貸方", "元手", "30");
  await work.getByRole("button", { name: "記帳する", exact: true }).click();
  await expect(status).toContainText("できました");
  await expect(status).toContainText("胡椒のページが0になり");
});
