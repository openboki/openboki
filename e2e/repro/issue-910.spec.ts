import { expect, test } from "@playwright/test";

// Issue #910: 貸したお金、借りたお金の利息の計算(ステップ5)が、ステップ4の本文と取引文で示した3,000円を
// そのまま答えさせ、式を使わずに正解できた。ステップ5は本文に無い条件(3か月分)を問う
test("利息の計算が、前のステップで示した金額を答えさせず、式を使った答えだけを正解にする", async ({ page }) => {
  await page.goto("/units/receivables-and-payables/loans");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const next = page.getByRole("button", { name: "次へ →" });
  const guide = page.getByRole("region", { name: "ガイド" });
  const work = page.getByRole("region", { name: "ワークスペース" });
  const status = page.getByRole("status").filter({ hasText: /もう一歩|できました/ });
  const post = async (d: [string, number], c: [string, number]) => {
    await work.getByLabel("借方の科目1").fill(d[0]);
    await work.getByLabel("借方の金額1").fill(String(d[1]));
    await work.getByLabel("貸方の科目1").fill(c[0]);
    await work.getByLabel("貸方の金額1").fill(String(c[1]));
    await work.getByRole("button", { name: "記帳する", exact: true }).click();
    await expect(status).toContainText("できました");
    await next.click();
  };
  const calc = async (value: string) => {
    await work.getByPlaceholder("金額(円)").fill(value);
    await work.getByRole("button", { name: "確認する" }).click();
  };

  await next.click();
  await post(["貸付金", 100000], ["普通預金", 100000]);
  for (const [k, v] of [
    ["資産", "増える"],
    ["負債", "変わらない"],
    ["純資産", "増える"],
    ["収益", "増える"],
    ["費用", "変わらない"],
  ])
    await work.getByLabel(`${k}の予想`, { exact: true }).selectOption({ label: v });
  await work.getByRole("button", { name: "予想して記帳する" }).click();
  await expect(status).toContainText("できました");
  await next.click();

  // ステップ4: 本文と取引文に半年分3,000円が出る
  await expect(guide).toContainText("半年分3,000円を普通預金から支払いました");
  await post(["支払利息", 3000], ["普通預金", 3000]);

  // ステップ5: 本文は3,000円を式の例として示し、問いは本文に無い3か月分
  await expect(page.getByText(/ステップ5 \//)).toBeVisible();
  await expect(guide).toContainText("3か月ごと");

  // ステップ4の金額をそのまま入れても正解にならず、期間が変わったことを指す
  await calc("3000");
  await expect(status).toContainText("もう一歩");
  await expect(status).toContainText("3か月分");

  // 1年分のまま、月数をそのまま掛けた、の2つには誤解が付く
  await calc("6000");
  await expect(status).toContainText("よくある思い込み: 利息を1年分のまま答える");
  await calc("18000");
  await expect(status).toContainText("よくある思い込み: 月数をそのまま掛ける");

  // 300,000 × 2% × 3/12 = 1,500が正解
  await calc("1500");
  await expect(status).toContainText("できました");
  await next.click();
  await expect(page.getByText(/ステップ6 \//)).toBeVisible();
});
