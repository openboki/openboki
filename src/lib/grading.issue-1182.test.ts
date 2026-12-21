import { describe, expect, it } from "vitest";
import { accountMap, unitMap } from "./content";
import { type TaskOf, gradePost } from "./grading";

// Issue #1182: 片側だけ正しい仕訳を入れ替えると、片側だけを名指しするパターンに当たり、
// 正しく書けていた側まで「借方と貸方が逆です」と言っていた
const post = (unitId: string, step: number) => {
  const unit = unitMap.get(unitId)!;
  return { task: unit.steps[step - 1].task as TaskOf<"post">, kind: unit.kind };
};
const entry = (debit: [string, number][], credit: [string, number][]) => ({
  debit: debit.map(([account, amount]) => ({ account, amount })),
  credit: credit.map(([account, amount]) => ({ account, amount })),
});

describe("片側だけ正しい仕訳を貸借逆と言わない", () => {
  it.each([
    ["bookkeeping-basics/five-elements", 2, entry([["cash", 1000000]], [["bank_deposit", 1000000]])],
    ["bookkeeping-basics/five-elements", 10, entry([["loans_payable", 100000]], [["capital_stock", 100000]])],
    ["bad-debts/bad-debt-loss", 2, entry([["accounts_receivable", 30000]], [["cash", 30000]])],
    ["closing-adjustments/reversing-entries", 4, entry([["accrued_expense", 4000]], [["loans_payable", 4000]])],
    ["closing-adjustments/reversing-entries", 6, entry([["loans_payable", 600000], ["interest_expense", 12000]], [["loans_payable", 612000]])],
    ["birth-of-double-entry/venetian-method-and-pacioli", 3, entry([["cash", 100]], [["niccolo", 100]])],
    ["merchandise/returns-and-costs", 3, entry([["accounts_payable", 10000]], [["miscellaneous_loss", 10000]])],
    ["merchandise/returns-and-costs", 3, entry([["merchandise_inventory", 10000]], [["purchases", 10000]])],
  ] as const)("%s ステップ%i", (unitId, step, e) => {
    const { task, kind } = post(unitId, step);
    const r = gradePost(task, e, accountMap, kind);
    expect(r.correct).toBe(false);
    expect(r.feedback).not.toContain("借方と貸方が逆です");
  });

  // 入れ替え判定でたまたま説明が付いていた形には、その側を名指しするパターンを足した
  it.each([
    ["birth-of-double-entry/venetian-method-and-pacioli", 3, entry([["cash", 100]], [["niccolo", 100]]), "現金のページは動きません"],
    ["cash-and-deposits/cash-over-and-short", 2, entry([["bank_deposit", 3000]], [["cash", 3000]]), "普通預金は動いていない"],
    ["receivables-and-payables/loans", 4, entry([["interest_expense", 3000]], [["loans_payable", 3000]]), "借入金(元本)は300,000のまま"],
  ] as const)("%s ステップ%i: 間違えた側だけを直させる", (unitId, step, e, text) => {
    const { task, kind } = post(unitId, step);
    const r = gradePost(task, e, accountMap, kind);
    expect(r.feedback).toContain(text);
    expect(r.feedback).not.toContain("借方と貸方が逆です");
  });

  it("取り違えを貸借逆にした仕訳には、引き続き入れ替えた形の説明が付く", () => {
    // 正解は「現金 / 資本金」。普通預金と取り違えたうえで貸借を逆にした
    const { task, kind } = post("bookkeeping-basics/five-elements", 2);
    const r = gradePost(task, entry([["capital_stock", 1000000]], [["bank_deposit", 1000000]]), accountMap, kind);
    expect(r.feedback).toContain("借方と貸方が逆です。入れ替えても、まだ直すところがあります。");
    expect(r.misconception).toBe("deposit_is_cash");
  });
});
