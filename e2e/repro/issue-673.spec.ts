import { expect, test, type Page } from "@playwright/test";

// 今月の仕入の純額に売上の返品5,000を使った47000・37000を答えると、汎用文だけが出る(返品と運賃 ステップ6、Issue #673)
type Line = [string, string];

async function post(page: Page, debit: Line[], credit: Line[]) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  for (const [side, lines] of [["借方", debit], ["貸方", credit]] as const) {
    for (let i = 0; i < lines.length; i++) {
      if (i > 0) await work.getByRole("button", { name: "行を追加" }).nth(side === "借方" ? 0 : 1).click();
      await work.getByLabel(`${side}の科目${i + 1}`).fill(lines[i][0]);
      await work.getByLabel(`${side}の金額${i + 1}`).fill(lines[i][1]);
    }
  }
  await work.getByRole("button", { name: "記帳する" }).click();
}

test("仕入の純額に売上の返品を使うと、取り違えを説明する", async ({ page }) => {
  await page.goto("/units/merchandise/returns-and-costs");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const next = page.getByRole("button", { name: "次へ →" });
  const done = page.getByRole("status").filter({ hasText: "できました" });
  await next.click();
  for (const [d, c] of [
    [[["仕入", "52000"]], [["買掛金", "50000"], ["現金", "2000"]]],
    [[["買掛金", "10000"]], [["仕入", "10000"]]],
    [[["売掛金", "30000"], ["発送費", "1500"]], [["売上", "30000"], ["現金", "1500"]]],
    [[["売上", "5000"]], [["売掛金", "5000"]]],
  ] as [Line[], Line[]][]) {
    await post(page, d, c);
    await expect(done).toBeVisible();
    await next.click();
  }
  const work = page.getByRole("region", { name: "ワークスペース" });
  const status = page.getByRole("status").filter({ hasText: "もう一歩" });
  // 値ごとに異なる語を待ち、1周目の描画が残ったまま2周目が通らないようにする
  for (const [v, lead] of [
    ["47000", "引いた5,000は"],
    ["37000", "10,000のほかに引いた5,000は"],
  ] as const) {
    await work.getByRole("textbox").first().fill(v);
    await work.getByRole("button", { name: "確認する" }).click();
    await expect(status).toContainText(lead);
    await expect(status).not.toContainText("まだ合っていません");
    await expect(status).toContainText("焼き菓子の売上の返品");
    await expect(status).toContainText("よくある思い込み");
    await expect(status).toContainText("仕入の返品と売上の返品の取り違え");
  }
});
