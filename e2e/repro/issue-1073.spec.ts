import { expect, test } from "@playwright/test";

// Issue #1073: ヴェネツィア式とパチョーリのステップ8「帳簿を閉じる」の本文が
// 「左に「利益と損失20」、右に「元手20」です」と答えを書き、残っている側の反対に書く判断を写しで済ませられた。
// 運営者の決定(記帳の足場): 単元で最初の締めの振替(ステップ6)は見本として本文に左右を残し、
// ステップ8は残高と移す先までを書いて左右はヒントへ移す
test("ステップ8の本文は残高と移す先だけを書き、残っている側に書くと誤解の説明が出る", async ({ page }) => {
  const guide = page.getByRole("region", { name: "ガイド" });
  const work = page.getByRole("region", { name: "ワークスペース" });
  const next = () => page.getByRole("button", { name: "次へ →" }).click();
  const status = page.getByRole("status").filter({ hasText: /もう一歩|できました/ });
  const fill = async (d: string, c: string, n: number) => {
    await work.getByLabel("借方の科目1").fill(d);
    await work.getByLabel("借方の金額1").fill(String(n));
    await work.getByLabel("貸方の科目1").fill(c);
    await work.getByLabel("貸方の金額1").fill(String(n));
    await work.getByRole("button", { name: "記帳する" }).click();
  };
  await page.goto("/units/birth-of-double-entry/venetian-method-and-pacioli");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  await next();
  await next();
  await fill("絹(フランドル航海)", "ニッコロ", 100);
  await expect(status).toContainText("できました");
  await next();
  await next();
  await work.getByRole("textbox").first().fill("30");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(status).toContainText("できました");
  await next();

  // ステップ6は単元で最初の締めの振替なので、見本として左右を本文に残す
  await expect(guide.getByRole("heading", { name: "利益と損失のページ" })).toBeVisible();
  await expect(guide).toContainText("左に「絹(フランドル航海)30」、右に「利益と損失30」です");
  await fill("絹(フランドル航海)", "利益と損失", 30);
  await expect(status).toContainText("できました");
  await next();
  await fill("利益と損失", "胡椒(ベイルート航海)", 10);
  await expect(status).toContainText("できました");
  await next();

  // ステップ8の本文は残高と移す先までを書き、左右は書かない
  await expect(guide.getByRole("heading", { name: "帳簿を閉じる" })).toBeVisible();
  await expect(guide).not.toContainText("左に「利益と損失20」、右に「元手20」です");
  await expect(guide).toContainText("右に20残っています");
  await expect(guide).toContainText("元手へ移す");

  // 残っている右にもう一度書く(残高を移す側を取り違える)
  await fill("元手", "利益と損失", 20);
  await expect(status).toContainText("残高を移す側を取り違える");
  await expect(status).toContainText("反対の左に20");

  await fill("利益と損失", "元手", 20);
  await expect(status).toContainText("できました");
  await expect(status).toContainText("元手が420");
});
