import { expect, test, type Page } from "@playwright/test";

// 「航海の儲けと複式の発見」ステップ4(ジョヴァンニに胡椒を掛けで売る)で、借方をマッテオにする・貸方をワインの口にすると、
// 誤解「人名勘定の相手を取り違える」「航海の口を取り違える」があるのに汎用文だけが出て誤解が付かなかった(Issue #665)
type Line = [string, string];

async function post(page: Page, debit: Line, credit: Line) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  await work.getByLabel("借方の科目1").fill(debit[0]);
  await work.getByLabel("借方の金額1").fill(debit[1]);
  await work.getByLabel("貸方の科目1").fill(credit[0]);
  await work.getByLabel("貸方の金額1").fill(credit[1]);
  await page.keyboard.press("Escape");
  await work.getByRole("button", { name: "記帳する", exact: true }).click();
}

test("ステップ4の相手違い・口違いに誤解の説明が付く(航海の儲けと複式の発見)", async ({ page }) => {
  await page.goto("/units/birth-of-double-entry/venture-profit-and-double-entry");
  const next = page.getByRole("button", { name: "次へ →" });
  const work = page.getByRole("region", { name: "ワークスペース" });
  const done = page.getByRole("status").filter({ hasText: "できました" });
  const wrong = page.getByRole("status").filter({ hasText: "もう一歩" });
  await next.click();
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 3000 }).catch(() => {});

  // ステップ2: もうけ30を答えて進む
  await work.getByPlaceholder("金額(ドゥカート)").fill("30");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(done).toBeVisible();
  await next.click();
  await next.click();
  await expect(page.getByText("ステップ4 / 9")).toBeVisible();

  // 相手を取り違えて借方をマッテオにする
  await post(page, ["マッテオ", "60"], ["胡椒(アレクサンドリア航海)", "60"]);
  await expect(wrong).toContainText("よくある思い込み: 人名勘定の相手を取り違える");
  await expect(wrong).not.toContainText("どのページに書くかを見直しましょう");

  // 売った商品を取り違えて貸方をワインの口にする
  await post(page, ["ジョヴァンニ", "60"], ["ワイン(クレタ航海)", "60"]);
  await expect(wrong).toContainText("よくある思い込み: 航海の口を取り違える");
  await expect(wrong).not.toContainText("どのページに書くかを見直しましょう");
});
