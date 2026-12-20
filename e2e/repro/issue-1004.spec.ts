import { expect, test } from "@playwright/test";

// Issue #1004: 小切手で払うのステップ4の本文が「左は仕入。右は、小切手を振り出したので当座預金です」と
// 仕訳の左右と科目を先に書き、記帳の課題が写すだけになっていた。
// ステップ2は単元で最初の記帳なので見本として左右を残し、ステップ4は本文から左右と科目を外してヒントへ移す
test("小切手で払う ステップ4: 本文は左右と科目を言わず、貸方を現金にすると誤解の説明が出る", async ({ page }) => {
  await page.goto("/units/cash-and-deposits/checking-account");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 8000 }).catch(() => {});
  const guide = page.getByRole("region", { name: "ガイド" });
  const ws = page.getByRole("region", { name: "ワークスペース" });
  const status = page.getByRole("status").filter({ hasText: /もう一歩|できました/ });
  const next = () => page.getByRole("button", { name: "次へ →" }).click();
  const post = async (d: string, c: string, amt: number) => {
    await ws.getByLabel("借方の科目1").fill(d);
    await ws.getByLabel("借方の科目1").press("Escape");
    await ws.getByLabel("借方の金額1").fill(String(amt));
    await ws.getByLabel("貸方の科目1").fill(c);
    await ws.getByLabel("貸方の科目1").press("Escape");
    await ws.getByLabel("貸方の金額1").fill(String(amt));
    await ws.getByRole("button", { name: "記帳する", exact: true }).click();
  };

  // ステップ2: 単元で最初の記帳は見本として左右を残す
  await next();
  await expect(guide).toContainText("左に当座預金、右に普通預金です");
  await post("当座預金", "普通預金", 200000);
  await expect(status).toContainText("できました");
  await next();

  // ステップ3: 予想
  for (const [k, v] of [["資産", "減る"], ["負債", "減る"], ["純資産", "変わらない"], ["収益", "変わらない"], ["費用", "変わらない"]])
    await ws.getByLabel(`${k}の予想`, { exact: true }).selectOption({ label: v });
  await ws.getByRole("button", { name: "予想して記帳する" }).click();
  await expect(status).toContainText("できました");
  await next();

  // ステップ4: 本文は何が増えて何が減るかまでで、左右と減らす口座の名前を書かない
  await expect(page.getByText("ステップ4 / 9")).toBeVisible();
  await expect(guide).toContainText("仕入(費用)が増えます");
  await expect(guide).not.toContainText("左は仕入");
  await expect(guide).not.toContainText("右は、小切手を振り出したので当座預金");
  await expect(guide).not.toContainText("「現金」と書きたくなりますが");

  // 貸方を現金にすると、本文から移した説明と誤解が出る
  await post("仕入", "現金", 25000);
  await expect(status).toContainText("もう一歩");
  await expect(status).toContainText("「現金」と書きたくなりますが、自分が振り出した小切手は当座預金から引き落とされます");
  await expect(status).toContainText("よくある思い込み: 小切手を渡したら現金が減る");

  // 左右と科目はヒントに残る
  await guide.getByRole("button", { name: "ヒントを見る" }).click();
  await expect(guide).toContainText("左に仕入25,000、右に当座預金25,000");

  await post("仕入", "当座預金", 25000);
  await expect(status).toContainText("できました");
  await next();
  await expect(page.getByText("ステップ5 / 9")).toBeVisible();
});
