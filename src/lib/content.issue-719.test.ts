import { describe, expect, it } from "vitest";
import { type TaskOf, gradeCalc, gradeClassify } from "./grading";
import { accountMap, misconceptionMap, unitMap } from "./content";

// Issue #719: 18日に後払いで買った8の扱いを、ステップ2の誤解は「貸しとは別」、ステップ4の誤解は「貸しからは引く」、
// ステップ5は右全体を「彼の負いを減らした分」と食い違って説明していた。「差し引く」見方に統一する
const unit = unitMap.get("birth-of-double-entry/memorandum-and-personal-accounts")!;

function task<T extends "classify" | "calc">(step: number, type: T) {
  const t = unit.steps[step].task;
  if (t.type !== type) throw new Error(`${type}ではない`);
  return t as TaskOf<T>;
}

const correctOf = (id: string) => misconceptionMap.get(id)!.correct;

describe("買って負った分は貸しから引く、という見方にそろう", () => {
  it("ステップ2の60に付く誤解と、ステップ4の18日を左に置く誤解が、同じ向きで説明する", () => {
    const step2 = gradeCalc(task(1, "calc"), 60);
    expect(step2.misconception).toBe("payment_to_counterparty_reduces_claim");
    const step4 = gradeClassify(
      task(3, "classify"),
      { mar9_wine: "left", mar14_receipt: "right", mar18_cloth: "left", mar20_pepper: "left", mar22_payment: "left" },
      accountMap,
    );
    expect(step4.misconception).toBe("credit_purchase_as_claim");
    for (const id of ["payment_to_counterparty_reduces_claim", "credit_purchase_as_claim", "purchase_from_counterparty_adds_claim"]) {
      expect(correctOf(id)).not.toContain("貸しとは別");
      expect(correctOf(id)).toMatch(/貸しから(は)?引く/);
    }
  });

  it("ステップ2の文言(hint・feedback)に「貸しとは別」が残らない", () => {
    const t = task(1, "calc");
    expect(t.hint).not.toContain("貸しとは別");
    for (const p of t.wrong_patterns ?? []) expect(p.feedback).not.toContain("貸しとは別");
  });
});

describe("ステップ5: 右の行を2種類として言い分ける", () => {
  it("135(18日までの左右を足す)のfeedbackと誤解の見方が、右全体を「彼の負いを減らした分」と呼ばない", () => {
    const r = gradeCalc(task(4, "calc"), 135);
    expect(r.misconception).toBe("balance_adds_both_sides");
    expect(r.feedback).not.toContain("右は彼の負いを減らした分");
    expect(r.feedback).toContain("こちらの負いが増えた行");
    const mis = misconceptionMap.get("balance_adds_both_sides")!;
    expect(mis.correct).not.toContain("右の行は左の負いを減らした分");
    expect(mis.correct).toContain("こちらの負いが増えた行");
    expect(mis.description).not.toContain("負いを増やす行として");
  });
});
