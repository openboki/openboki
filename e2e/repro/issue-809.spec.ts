import { expect, test } from "@playwright/test";

// 科目の候補は評価勘定を「貸倒引当金(控除)」と見せるが、その表記どおりに打つと「という科目はありません」になっていた
test("候補に見えるとおり「貸倒引当金(控除)」と打っても科目として通り、記帳できる", async ({ page }) => {
  await page.goto("/units/bad-debts/allowance-for-doubtful-accounts");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const next = page.getByRole("button", { name: "次へ →" });
  const work = page.getByRole("region", { name: "ワークスペース" });
  const calc = async (value: string) => {
    await work.getByPlaceholder("金額(円)").fill(value);
    await work.getByRole("button", { name: "確認する" }).click();
    await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  };

  await next.click(); // ステップ2
  await calc("4000");
  await next.click(); // ステップ3
  for (const [element, value] of [["資産", "減る"], ["負債", "変わらない"], ["純資産", "減る"], ["収益", "変わらない"], ["費用", "増える"]]) {
    await work.getByLabel(`${element}の予想`, { exact: true }).selectOption({ label: value });
  }
  await work.getByRole("button", { name: "予想して記帳する" }).click();
  await next.click(); // ステップ4
  await calc("196000");
  await next.click(); // ステップ5
  await next.click(); // ステップ6
  await calc("2000");
  await next.click(); // ステップ7

  const field = work.getByLabel("貸方の科目1");
  await field.pressSequentially("貸倒引当");
  await expect(page.getByRole("listbox", { name: "科目の候補" }).getByRole("option").first()).toContainText("貸倒引当金(控除)");
  await field.fill("貸倒引当金（控除）");
  await field.blur();
  await expect(work.getByText("という科目はありません")).toHaveCount(0);

  await work.getByLabel("借方の科目1").fill("貸倒引当金繰入");
  await work.getByLabel("借方の金額1").fill("2000");
  await work.getByLabel("貸方の金額1").fill("2000");
  await page.keyboard.press("Escape");
  await work.getByRole("button", { name: "記帳する" }).click();
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
});
