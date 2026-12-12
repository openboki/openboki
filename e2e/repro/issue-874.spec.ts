import { expect, test } from "@playwright/test";

// 貸倒引当金・貸倒損失は「貸し倒れ〜」で通るのに、繰入と戻入は送り仮名付きで打つと科目として読まれなかった
test("科目欄の「貸し倒れ引当金繰入」「貸し倒れ引当金戻入」が候補に出て確定できる", async ({ page }) => {
  await page.goto("/units/bad-debts/allowance-for-doubtful-accounts");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const work = page.getByRole("region", { name: "ワークスペース" });
  const next = () => page.getByRole("button", { name: "次へ →" }).click();
  const answer = async (value: string) => {
    await work.getByPlaceholder("金額(円)").fill(value);
    await work.getByRole("button", { name: "確認する" }).click();
    await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  };
  await next();
  await answer("4000");
  await next();
  for (const [label, value] of [["資産の予想", "decrease"], ["負債の予想", "none"], ["純資産の予想", "decrease"], ["収益の予想", "none"], ["費用の予想", "increase"]]) {
    await work.getByLabel(label, { exact: true }).selectOption(value);
  }
  await work.getByRole("button", { name: "予想して記帳する" }).click();
  await next();
  await answer("196000");
  await next();
  await next();
  await answer("2000");
  await next();
  await expect(page.getByText("ステップ7 / 10")).toBeVisible();

  const candidates = page.getByRole("listbox", { name: "科目の候補" });
  for (const [typed, name] of [["貸し倒れ引当金繰入", "貸倒引当金繰入"], ["貸し倒れ引当金戻入", "貸倒引当金戻入"]]) {
    const field = work.getByLabel("借方の科目1");
    await field.fill(typed);
    await expect(candidates).toContainText(name);
    await work.getByLabel("借方の金額1").focus();
    await expect(field).toHaveValue(name);
    await expect(field).not.toHaveAttribute("aria-invalid", "true");
  }
});
