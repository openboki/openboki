import { expect, test, type Page } from "@playwright/test";

// Issue #661: 「ヴェネツィア式とパチョーリ」ステップ9「広まる」が、複式の「ヴェネツィア式」が日本に届いたのを
// 「1873年、『帳合之法』」と書いていた。同じ単元の出典注記は初編(単式)を1873年、二編(複式)を1874年としていて、
// 本文のままだと複式が1873年の初編で届いたと読める。本文を出典注記と同じ事実にそろえる
async function post(page: Page, debit: string, credit: string, amount: number) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  await work.getByLabel("借方の科目1").fill(debit);
  await work.getByLabel("借方の金額1").fill(String(amount));
  await work.getByLabel("貸方の科目1").fill(credit);
  await work.getByLabel("貸方の金額1").fill(String(amount));
  await work.getByRole("button", { name: "記帳する" }).click();
  await expect(page.getByRole("status").filter({ hasText: "できました" }).first()).toBeVisible();
}

test("ヴェネツィア式とパチョーリ: 日本への到来の記述が出典注記と合う", async ({ page }) => {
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
  await expect(page.getByText("ステップ9 / 10")).toBeVisible();

  const guide = page.getByRole("region", { name: "ガイド" });
  await expect(guide).toContainText("広まる");
  // 複式のヴェネツィア式の到来を、単式の初編の年だけで言い切らない
  await expect(guide).not.toContainText("日本に届くのは1873年、『帳合之法』が西洋の簿記を紹介したときです");
  // 複式を説いた二編の年(1874年)が本文に出て、出典注記と同じ事実を言う
  await expect(guide).toContainText("1874年");
  await expect(guide).toContainText("『帳合之法』");
});
