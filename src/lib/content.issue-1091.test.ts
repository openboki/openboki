import { describe, expect, it } from "vitest";
import { type TaskOf, gradeClassify } from "./grading";
import { accountMap, unitMap } from "./content";

// Issue #1091: 「返品と運賃」の箱に分ける(ステップ7)で発送費を資産に入れると、
// 他の単元では付く誤解「費用と資産の混同」が付かず、科目の説明だけが出ていた
const unit = unitMap.get("merchandise/returns-and-costs")!;
const classify = unit.steps[6].task as TaskOf<"classify">;

describe("返品と運賃 ステップ7", () => {
  it("発送費を資産の箱に入れると、費用と資産の混同が付く", () => {
    const r = gradeClassify(classify, { shipping_expense: "asset", purchases: "expense", accounts_payable: "liability", accounts_receivable: "asset" }, accountMap);
    expect(r.correct).toBe(false);
    expect(r.misconceptions).toEqual(["expense_as_asset"]);
  });

  it("発送費と仕入を両方資産の箱に入れると、費用と資産の混同と仕入は資産が付く", () => {
    const r = gradeClassify(classify, { shipping_expense: "asset", purchases: "asset", accounts_payable: "liability", accounts_receivable: "asset" }, accountMap);
    expect(r.correct).toBe(false);
    expect(r.misconceptions).toEqual(expect.arrayContaining(["expense_as_asset", "purchase_is_asset"]));
  });
});
