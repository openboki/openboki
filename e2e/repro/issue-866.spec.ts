import { expect, test, type Locator, type Page } from "@playwright/test";

// Issue #866: ふりかえりと用語「複式簿記」が、いまの仕訳も「2つのページに同じ額」をそのまま受け継ぐと書いていた。
// 現代の単元には3科目以上で額が違う仕訳があるので、受け継いだのは「借方の合計と貸方の合計を同じにする」ことだと書く。

const next = (page: Page) => page.getByRole("button", { name: "次へ →" }).first().click();

const fill = async (work: Locator, d: string, da: number, c: string, ca: number) => {
  await work.getByLabel("借方の科目1").fill(d);
  await work.getByLabel("借方の金額1").fill(String(da));
  await work.getByLabel("貸方の科目1").fill(c);
  await work.getByLabel("貸方の金額1").fill(String(ca));
};

test("用語集の複式簿記が、いまの仕訳を2ページ同額に限らない", async ({ page }) => {
  await page.goto("/glossary#double_entry");
  const entry = page.locator("#double_entry");
  await expect(entry).toContainText("複式簿記");
  await expect(entry).not.toContainText("いまの仕訳はこの形をそのまま受け継いでいる");
  await expect(entry).toContainText("借方の合計と貸方の合計を同じにする");
});

test("航海の儲けと複式の発見のふりかえりが、いまの仕訳を2ページ同額に限らない", async ({ page }) => {
  await page.goto("/units/birth-of-double-entry/venture-profit-and-double-entry");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const work = page.getByRole("region", { name: "ワークスペース" });
  const guide = page.getByRole("region", { name: "ガイド" });
  const done = page.getByRole("status").filter({ hasText: "できました" });
  await next(page);
  await work.locator("input").first().fill("30");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(done).toBeVisible();
  await next(page);
  await next(page);
  await fill(work, "ジョヴァンニ", 60, "胡椒(アレクサンドリア航海)", 60);
  await work.getByRole("button", { name: /記帳する/ }).click();
  await expect(done).toBeVisible();
  await next(page);
  await next(page);
  await work.getByRole("radio").nth(2).check();
  await fill(work, "ジョヴァンニ", 50, "ワイン(クレタ航海)", 50);
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(done).toBeVisible();
  await next(page);
  await fill(work, "胡椒(アレクサンドリア航海)", 30, "元手", 30);
  await work.getByRole("button", { name: /記帳する/ }).click();
  await expect(done).toBeVisible();
  await next(page);
  await next(page);
  await expect(guide.getByRole("heading", { name: "ふりかえり" })).toBeVisible();
  await expect(guide).not.toContainText("そのまま受け継いでいます");
  await expect(guide).toContainText("借方の合計と貸方の合計を同じにする");
});
