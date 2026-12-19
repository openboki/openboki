import { expect, test } from "@playwright/test";

// Issue #976: 「5つの要素と仕訳」のステップ8・9のcalcは、答え(当期純利益30,000、資産合計1,330,000)が
// 結果の表の合計欄にそのまま出ていて、計算せずに写して正解できた。
// ステップ8は家賃を変えた当期純利益、ステップ9はもう50,000払った後の現金の残高を問い、表の合計を写しても正解にならない
test("ステップ8・9は、結果の表に出ている金額を写しても正解にならず、計算した答えだけが通る", async ({ page }) => {
  test.setTimeout(60_000);
  const work = page.getByRole("region", { name: "ワークスペース" });
  const result = page.getByRole("region", { name: "結果" });
  const next = page.getByRole("button", { name: "次へ →" });
  const status = page.getByRole("status").filter({ hasText: /もう一歩|できました/ });
  const post = async (d: string, c: string, amount: string) => {
    await work.getByLabel("借方の科目1").fill(d);
    await work.getByLabel("借方の金額1").fill(amount);
    await work.getByLabel("貸方の科目1").fill(c);
    await work.getByLabel("貸方の金額1").fill(amount);
    await work.getByRole("button", { name: "記帳する" }).click();
    await expect(status).toContainText("できました");
    await next.click();
  };
  const calc = async (value: string) => {
    await work.getByPlaceholder("金額(円)").fill(value);
    await work.getByRole("button", { name: "確認する" }).click();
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

  // ステップ8: 表には当期純利益30,000が出ているが、問いは家賃を70,000に変えたときの金額
  await expect(page.getByText(/ステップ8 \//)).toBeVisible();
  await expect(work).toContainText("家賃が70,000円だったら");
  await expect(result.getByRole("region", { name: "損益計算書" })).toContainText("当期純利益30,000");
  await calc("30000");
  await expect(status).toContainText("もう一歩");
  await expect(status).toContainText("家賃を70,000に変えて");
  await calc("310000");
  await expect(status).toContainText("よくある思い込み: お金が入れば収益");
  await calc("10000");
  await expect(status).toContainText("できました");
  await next.click();

  // ステップ9: 表には資産合計1,330,000と現金730,000が出ているが、問いはもう50,000払った後の現金の残高
  await expect(page.getByText(/ステップ9 \//)).toBeVisible();
  await expect(work).toContainText("現金の残高はいくらになりますか");
  await expect(result.getByRole("region", { name: "貸借対照表" })).toContainText("資産合計1,330,000");
  await calc("1330000");
  await expect(status).toContainText("もう一歩");
  await calc("730000");
  await expect(status).toContainText("払う前の残高");
  await calc("780000");
  await expect(status).toContainText("よくある思い込み: お金が出ていく側を左に書く");
  await calc("680000");
  await expect(status).toContainText("できました");
  await next.click();
  // ステップ10は本文が科目と左右を示さない記帳(#977)
  await expect(page.getByText("ステップ10 / 11")).toBeVisible();
  await post("借入金", "現金", "100000");
  await expect(page.getByText("ステップ11 / 11")).toBeVisible();
});
