import { expect, test } from "@playwright/test";

// 5つの要素と仕訳のふりかえり(ステップ11)が、単元内で定義も用語リンクも無い「複式簿記」を使っていた(Issue #1180)。
// 語を使うなら用語ボタンで引けること、使わないなら文中に出ないことを確かめる
test("5つの要素と仕訳 ふりかえり: 複式簿記を未定義のまま使わない", async ({ page }) => {
  await page.goto("/units/bookkeeping-basics/five-elements");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 8000 }).catch(() => {});
  const ws = page.getByRole("region", { name: "ワークスペース" });
  const status = page.getByRole("status");
  const ok = status.filter({ hasText: "できました" });
  const next = () => page.getByRole("button", { name: "次へ →" }).first().click();
  const post = async (d: string, c: string, amt: number) => {
    await ws.getByLabel("借方の科目1").fill(d);
    await ws.getByLabel("借方の金額1").fill(String(amt));
    await ws.getByLabel("貸方の科目1").fill(c);
    await ws.getByLabel("貸方の金額1").fill(String(amt));
    await ws.getByRole("button", { name: "記帳する" }).click();
  };
  await next();
  await post("現金", "資本金", 1000000);
  await expect(ok).toBeVisible();
  await next();
  await ws.getByLabel("資産の予想", { exact: true }).selectOption({ label: "変わらない" });
  await ws.getByRole("button", { name: "予想して記帳する" }).click();
  await next();
  await post("現金", "借入金", 300000);
  await expect(ok).toBeVisible();
  await next();
  await post("現金", "売上", 80000);
  await expect(ok).toBeVisible();
  await next();
  await post("支払家賃", "現金", 50000);
  await expect(ok).toBeVisible();
  await next();
  const board = ws.getByRole("group", { name: "仕分けボード" });
  for (const [chip, box] of [["現金", "資産"], ["備品", "資産"], ["借入金", "負債"], ["資本金", "純資産"], ["売上", "収益"], ["支払家賃", "費用"]]) {
    await board.getByRole("button", { name: chip, exact: true }).click();
    await board.getByRole("button", { name: `${box} ← ここに入れる`, exact: true }).click();
  }
  await ws.getByRole("button", { name: "確認する" }).click();
  await expect(ok).toBeVisible();
  await next();
  const amount = ws.getByPlaceholder(/^金額\(/);
  await amount.fill("10000");
  await ws.getByRole("button", { name: "確認する" }).click();
  await expect(ok).toBeVisible();
  await next();
  await expect(page.getByText("ステップ9 / 11")).toBeVisible();
  await amount.fill("680000");
  await ws.getByRole("button", { name: "確認する" }).click();
  await expect(ok).toBeVisible();
  await next();
  await post("借入金", "現金", 100000);
  await expect(ok).toBeVisible();
  await next();
  await expect(page.getByText("ステップ11 / 11")).toBeVisible();
  const guide = page.getByRole("region", { name: "ガイド" });
  await expect(guide.getByText("土台がそろいました")).toBeVisible();
  if ((await guide.getByText(/複式簿記/).count()) > 0) {
    await expect(guide.getByRole("button", { name: "複式簿記" })).toBeVisible();
  }
});
