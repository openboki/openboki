import { expect, test } from "@playwright/test";

// 「仕入と売上」ステップ5で、支払家賃まで引いた-10000 / 10000に汎用文しか出なかった(Issue #1047)
test("仕入と売上のcalcで家賃も引いた答えに専用の説明が付く", async ({ page }) => {
  await page.goto("/units/merchandise/three-account-method");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const work = page.getByRole("region", { name: "ワークスペース" });
  const next = () => page.getByRole("button", { name: "次へ →" }).click();
  const done = () => expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  const post = async (d: string, c: string, amount: string) => {
    await work.getByLabel("借方の科目1").fill(d);
    await work.getByLabel("借方の金額1").fill(amount);
    await work.getByLabel("貸方の科目1").fill(c);
    await work.getByLabel("貸方の金額1").fill(amount);
    await work.getByRole("button", { name: "記帳する" }).click();
    await done();
  };
  await next();
  await post("仕入", "現金", "30000");
  await next();
  await post("仕入", "現金", "20000");
  await next();
  for (const [n, v] of [["資産", "増える"], ["負債", "変わらない"], ["純資産", "増える"], ["収益", "増える"], ["費用", "変わらない"]]) {
    await work.getByLabel(`${n}の予想`, { exact: true }).selectOption({ label: v });
  }
  await work.getByRole("button", { name: "予想して記帳する" }).click();
  await done();
  await next();
  const status = page.getByRole("status").filter({ hasText: "もう一歩" });
  // 値ごとに異なる語を待ち、1周目の描画が残ったまま2周目が通らないようにする
  for (const [v, lead] of [
    ["-10000", "支払家賃50,000まで引いています"],
    ["10000", "符号を落とした形です"],
  ] as const) {
    await work.getByPlaceholder(/金額/).fill(v);
    await work.getByRole("button", { name: "確認する" }).click();
    await expect(status).toContainText(lead);
    await expect(status).not.toContainText("まだ合っていません");
    await expect(status).toContainText("売り物の仕入ではなく");
  }
});
