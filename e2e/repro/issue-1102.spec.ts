import { type Page, expect, test } from "@playwright/test";

// Issue #1102: ステップ6「写し忘れを見つける」の誤りの行を選ぶ一覧で、写し忘れた行だけ貸方が「—」と出て、
// 試算の差50を読まなくても解けた。一覧は取引文と金額だけにし、片側が空の行をほかの行と見分けられなくする

async function fill(work: ReturnType<Page["getByRole"]>, side: "借方" | "貸方", account: string, amount: string) {
  await work.getByLabel(`${side}の科目1`).fill(account);
  await work.getByLabel(`${side}の科目1`).press("Escape");
  await work.getByLabel(`${side}の金額1`).fill(amount);
}

test("写し忘れを見つけるステップの一覧は取引文と金額だけで、写し忘れた行が「—」で目立たない", async ({ page }) => {
  const work = page.getByRole("region", { name: "ワークスペース" });
  const next = page.getByRole("button", { name: "次へ →" });
  const status = page.getByRole("status").filter({ hasText: /もう一歩|できました/ });
  await page.goto("/units/birth-of-double-entry/venture-profit-and-double-entry");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});

  await next.click();
  await work.getByPlaceholder(/金額/).fill("30");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(status).toContainText("できました");
  await next.click();
  await next.click();
  await fill(work, "借方", "ジョヴァンニ", "60");
  await fill(work, "貸方", "胡椒(アレクサンドリア航海)", "60");
  await work.getByRole("button", { name: "記帳する", exact: true }).click();
  await expect(status).toContainText("できました");
  await next.click();
  await next.click();
  await expect(page.getByText("ステップ6 / 9")).toBeVisible();

  const rows = work.locator("label").filter({ has: page.getByRole("radio") });
  await expect(rows).toHaveCount(5);
  const missing = rows.filter({ hasText: "ジョヴァンニにワイン5樽を50ドゥカートで売った" });
  await expect(missing).not.toContainText("—");
  // 両側そろった行と同じ形(取引文 + 金額)で、科目名は出ない
  await expect(missing).toHaveText(/^ジョヴァンニにワイン5樽を50ドゥカートで売った\s*50$/);
  await expect(rows.nth(0)).toHaveText(/^ワイン10樽を80ドゥカートで買った\s*80$/);
  const list = work.getByRole("list").filter({ has: page.getByRole("radio") });
  for (const text of ["ジョヴァンニ 50", "現金 80", "マッテオ 30"]) await expect(list).not.toContainText(text);

  // 行を選ぶと、これまでどおり片側が空の仕訳が仕訳エディタに読み込まれて直せる
  await rows.nth(2).getByRole("radio").check();
  await expect(work.getByLabel("借方の科目1")).toHaveValue("ジョヴァンニ");
  await expect(work.getByLabel("貸方の科目1")).toHaveValue("");
  await fill(work, "貸方", "ワイン(クレタ航海)", "50");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(status).toContainText("できました");
});
