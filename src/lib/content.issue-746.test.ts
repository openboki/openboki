import { describe, expect, it } from "vitest";
import { type TaskOf, gradePost } from "./grading";
import { unitMap } from "./content";

// Issue #746: 「返品と運賃」の仕入の返品(ステップ3)で右を雑益・左を雑損にすると、
// 既存の誤解で説明できるのに付かず、汎用文だけが出ていた。
// 同じIssueの箱に分ける(ステップ7)は、記帳に置き換わったので無くなった(Issue #906)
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
});
