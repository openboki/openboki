import { expect, test } from "@playwright/test";

// Issue #980: ステップ2で現金の仕入を記帳し、成功文が箱の動きを見せた直後に、ステップ3で同じ形の取引の動きを
// 予想させていたので、予想が直前の画面の読み写しになっていた。ステップ3は焼き菓子の記帳(post)にし、
// 予想は売上の取引(ステップ4)へ移す。予想欄の箱の名前は伏せない(IDEは変えない)
test("ステップ3は焼き菓子を記帳し、売上の取引を予想する(仕入を減らすと予想したら誤解が付く)", async ({ page }) => {
  const work = page.getByRole("region", { name: "ワークスペース" });
  const guide = page.getByRole("region", { name: "ガイド" });
  const next = page.getByRole("button", { name: "次へ →" });
  const done = page.getByRole("status").filter({ hasText: "できました" });
  const wrong = page.getByRole("status").filter({ hasText: "もう一歩" });
  const post = async (debit: string, credit: string, amount: string) => {
    await work.getByLabel("借方の科目1").fill(debit);
    await work.getByLabel("借方の金額1").fill(amount);
    await work.getByLabel("貸方の科目1").fill(credit);
    await work.getByLabel("貸方の金額1").fill(amount);
    await work.getByRole("button", { name: "記帳する" }).click();
  };
  const predict = async (picks: Record<string, string>) => {
    for (const [el, label] of Object.entries(picks)) await work.getByLabel(`${el}の予想`, { exact: true }).selectOption({ label });
    await work.getByRole("button", { name: "予想して記帳する" }).click();
  };

  await page.goto("/units/merchandise/three-account-method");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  await next.click();
  await post("仕入", "現金", "30000");
  await expect(done).toContainText("費用の箱に「仕入」が現れ、現金が同じだけ減りました。");
  await next.click();

  // ステップ3: 仕入の2回目は予想ではなく記帳。予想欄は無い
  await expect(page.getByText(/ステップ3 \//)).toBeVisible();
  await expect(guide).toContainText("焼き菓子(商品)20,000円分を仕入れ、代金は現金で支払った");
  await expect(work.getByLabel("資産の予想", { exact: true })).toHaveCount(0);
  await post("仕入", "現金", "20000");
  await expect(done).toContainText("当期純損失");
  await next.click();

  // ステップ4: 売上の取引を予想する。本文は箱の動きを先に言わない
  await expect(page.getByText(/ステップ4 \//)).toBeVisible();
  await expect(guide).toContainText("コーヒー豆と焼き菓子(商品)を90,000円で売り、代金は現金で受け取った");
  await expect(guide).toContainText("仕入を減らす必要はあるでしょうか");
  await expect(guide).not.toContainText("資産が増え");
  await expect(guide).not.toContainText("収益が増え");
  await expect(work).toContainText("これから記帳する仕訳");
  await predict({ 資産: "増える", 負債: "変わらない", 純資産: "増える", 収益: "増える", 費用: "減る" });
  await expect(wrong).toContainText("売ったときに仕入を減らす必要はありません");
  await expect(wrong).toContainText("よくある思い込み: 仕入は資産");
});

test("売上の予想が合うと、成功文が仕入はそのままだと言い、売上と仕入の差を次のcalcにつなぐ", async ({ page }) => {
  const work = page.getByRole("region", { name: "ワークスペース" });
  const next = page.getByRole("button", { name: "次へ →" });
  const done = page.getByRole("status").filter({ hasText: "できました" });
  const post = async (debit: string, credit: string, amount: string) => {
    await work.getByLabel("借方の科目1").fill(debit);
    await work.getByLabel("借方の金額1").fill(amount);
    await work.getByLabel("貸方の科目1").fill(credit);
    await work.getByLabel("貸方の金額1").fill(amount);
    await work.getByRole("button", { name: "記帳する" }).click();
    await expect(done).toBeVisible();
  };

  await page.goto("/units/merchandise/three-account-method");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  await next.click();
  await post("仕入", "現金", "30000");
  await next.click();
  await post("仕入", "現金", "20000");
  await next.click();
  for (const [el, label] of Object.entries({ 資産: "増える", 負債: "変わらない", 純資産: "増える", 収益: "増える", 費用: "変わらない" })) {
    await work.getByLabel(`${el}の予想`, { exact: true }).selectOption({ label });
  }
  await work.getByRole("button", { name: "予想して記帳する" }).click();
  await expect(done).toContainText("仕入はそのまま");
  await expect(done).toContainText("今月の豆と菓子の売上90,000と仕入50,000");
  await expect(page.getByRole("region", { name: "結果" })).toContainText("当期純利益");
  await next.click();
  await work.getByPlaceholder("金額(円)").fill("40000");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(done).toBeVisible();
});
