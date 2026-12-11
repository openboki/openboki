import { describe, expect, it } from "vitest";
import { type TaskOf, gradeClassify, gradePost } from "./grading";
import { accountMap, unitMap } from "./content";

// Issue #746: 「返品と運賃」の仕入の返品(ステップ3)で右を雑益・左を雑損にする、箱に分ける(ステップ7)で発送費を負債に入れると、
// 既存の誤解で説明できるのに付かず、汎用文だけが出ていた
const unit = unitMap.get("merchandise/returns-and-costs")!;

function entry(debit: [string, number][], credit: [string, number][]) {
  return {
    debit: debit.map(([account, amount]) => ({ account, amount })),
    credit: credit.map(([account, amount]) => ({ account, amount })),
  };
}

describe("返品と運賃", () => {
  const returns = unit.steps[2].task as TaskOf<"post">;

  it("ステップ3: 右を雑益にすると、返品を新しい取引として記録が付く", () => {
    const r = gradePost(returns, entry([["accounts_payable", 10000]], [["miscellaneous_gain", 10000]]));
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("return_as_new_transaction");
  });

  it("ステップ3: 左を雑損にすると、返品を新しい取引として記録が付く", () => {
    const r = gradePost(returns, entry([["miscellaneous_loss", 10000]], [["purchases", 10000]]));
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("return_as_new_transaction");
  });

  it("ステップ7: 発送費を負債の箱に入れると、費用と負債の混同が付く", () => {
    const classify = unit.steps[6].task as TaskOf<"classify">;
    const r = gradeClassify(classify, { shipping_expense: "liability", purchases: "expense", accounts_payable: "liability", accounts_receivable: "asset" }, accountMap);
    expect(r.correct).toBe(false);
    expect(r.misconceptions).toEqual(["expense_as_liability"]);
  });
});
