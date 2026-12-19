import { expect, test } from "@playwright/test";

// Issue #977: 「5つの要素と仕訳」の記帳4ステップ(2・4・5・6)は、どれも本文が両側の科目を名指しし、
// 要素の規則から左右を自分で決める記帳が無いままふりかえりで規則をまとめていた。
// ステップ9と10の間に、本文が科目名も左右も示さない記帳(借入金の一部を現金で返す)を足した
test("ステップ10は本文が科目と左右を示さず、負債を左で減らす仕訳だけが通り、左右を逆にすると誤解が付く", async ({ page }) => {
  test.setTimeout(60_000);
  const guide = page.getByRole("region", { name: "ガイド" });
  const work = page.getByRole("region", { name: "ワークスペース" });
  const next = page.getByRole("button", { name: "次へ →" });
  const status = page.getByRole("status").filter({ hasText: /もう一歩|できました/ });
  const fill = async (d: string, c: string, amount: string) => {
    await work.getByLabel("借方の科目1").fill(d);
    await work.getByLabel("借方の金額1").fill(amount);
    await work.getByLabel("貸方の科目1").fill(c);
    await work.getByLabel("貸方の金額1").fill(amount);
    await work.getByRole("button", { name: "記帳する" }).click();
  };
  const post = async (d: string, c: string, amount: string) => {
    await fill(d, c, amount);
    await expect(status).toContainText("できました");
    await next.click();
  };
  const calc = async (value: string) => {
    await work.getByPlaceholder("金額(円)").fill(value);
    await work.getByRole("button", { name: "確認する" }).click();
    await expect(status).toContainText("できました");
    await next.click();
  };

  await page.goto("/units/bookkeeping-basics/five-elements");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  await next.click();
  await post("現金", "資本金", "1000000");
  await work.getByLabel("資産の予想", { exact: true }).selectOption({ label: "変わらない" });
  await work.getByRole("button", { name: "予想して記帳する" }).click();
  await expect(status).toContainText("できました");
  await next.click();
  await post("現金", "借入金", "300000");
  await post("現金", "売上", "80000");
  await post("支払家賃", "現金", "50000");
  const board = work.getByRole("group", { name: "仕分けボード" });
  for (const [chip, box] of [["現金", "資産"], ["備品", "資産"], ["借入金", "負債"], ["資本金", "純資産"], ["売上", "収益"], ["支払家賃", "費用"]]) {
    await board.getByRole("button", { name: chip, exact: true }).click();
    await board.getByRole("button", { name: `${box} ← ここに入れる`, exact: true }).click();
  }
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(status).toContainText("できました");
  await next.click();
  await calc("10000");
  await calc("680000");

  // ステップ10: 本文と「やること」に正解の科目「借入金」も側の言葉も出ない
  await expect(page.getByText("ステップ10 / 11")).toBeVisible();
  await expect(guide).toContainText("今回は自分で決めてみましょう");
  await expect(guide).toContainText("やること");
  await expect(guide).not.toContainText("借入金");
  await expect(guide).not.toContainText(/左|右|借方|貸方/);

  // 左右を逆にすると「借方は常に増加」の誤解が付く
  await fill("現金", "借入金", "100000");
  await expect(status).toContainText("もう一歩");
  await expect(status).toContainText("よくある思い込み: 借方は常に増加");

  // 負債を左で減らす仕訳で正解になり、貸借対照表の借入金と現金が減る
  await fill("借入金", "現金", "100000");
  await expect(status).toContainText("できました");
  const balanceSheet = page.getByRole("region", { name: "結果" }).getByRole("region", { name: "貸借対照表" });
  await expect(balanceSheet).toContainText("借入金200,000");
  await expect(balanceSheet).toContainText("現金630,000");
  await next.click();
  await expect(page.getByText("ステップ11 / 11")).toBeVisible();
  await expect(guide).toContainText("6つの取引");
});
