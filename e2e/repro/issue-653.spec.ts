import { expect, test, type Page } from "@playwright/test";

// Issue #653: 歴史パスの最後の単元「ヴェネツィア式とパチョーリ」のふりかえりが、まだ習っていない「減価償却」で
// 次の時代を予告するのに、そこへ進む案内が無く行き止まりだった。同じパスの「航海の儲けと複式の発見」ステップ9と
// 同じ形で、いま読める単元「減価償却とは何か」へのリンクを付ける。パスへ戻るリンクは#623の一覧で出る
async function post(page: Page, debit: string, credit: string, amount: number) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  await work.getByLabel("借方の科目1").fill(debit);
  await work.getByLabel("借方の金額1").fill(String(amount));
  await work.getByLabel("貸方の科目1").fill(credit);
  await work.getByLabel("貸方の金額1").fill(String(amount));
  await work.getByRole("button", { name: "記帳する" }).click();
  await expect(page.getByRole("status").filter({ hasText: "できました" }).first()).toBeVisible();
}

test("歴史パスの最後の単元のふりかえりから、予告した減価償却の単元と歴史パスへ進める", async ({ page }) => {
  await page.goto("/units/birth-of-double-entry/venetian-method-and-pacioli");
  const next = () => page.getByRole("button", { name: "次へ →" }).first().click();
  const work = page.getByRole("region", { name: "ワークスペース" });
  await next();
  await next();
  await post(page, "絹(フランドル航海)", "ニッコロ", 100);
  await next();
  await next();
  await work.getByRole("spinbutton").or(work.getByRole("textbox")).first().fill("30");
  await work.getByRole("button", { name: "確認する" }).click();
  await next();
  await post(page, "絹(フランドル航海)", "利益と損失", 30);
  await next();
  await post(page, "利益と損失", "胡椒(ベイルート航海)", 10);
  await next();
  await post(page, "利益と損失", "元手", 20);
  await next();
  await next();
  await expect(page.getByText("ステップ10 / 10")).toBeVisible();

  const guide = page.getByRole("region", { name: "ガイド" });
  await expect(guide).toContainText("減価償却");
  // 予告した「減価償却」から、いま読める3級の単元へ進める
  const unitLink = guide.getByRole("link", { name: /減価償却とは何か/ });
  await expect(unitLink).toHaveAttribute("href", "/units/depreciation/what-is-depreciation");
  // 歴史パスへ戻れる(#623)
  await expect(guide.getByRole("link", { name: "会計の歴史パス" })).toHaveAttribute("href", "/paths/accounting-history");

  await unitLink.click();
  await page.waitForURL(/\/units\/depreciation\/what-is-depreciation$/);
  await expect(page.getByRole("heading", { name: /減価償却とは何か/ }).first()).toBeVisible();
});
