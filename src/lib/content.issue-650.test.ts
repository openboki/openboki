import { describe, expect, it } from "vitest";
import { type TaskOf, gradePost, gradePredict } from "./grading";
import { accountMap, unitMap } from "./content";

// Issue #650: 「貸したお金、借りたお金」で、ステップ2の右を借入金にした誤答と、
// ステップ3の予想で資産を「減る」にした誤答に誤解が付かず、汎用文だけが出た
const unit = unitMap.get("receivables-and-payables/loans")!;

function task<T extends "post" | "predict">(step: number, type: T) {
  const t = unit.steps[step].task;
  if (t.type !== type) throw new Error(`${type}ではない`);
  return t as TaskOf<T>;
}

describe("ステップ2: お金を貸す", () => {
  it("右を借入金にすると、貸付金と借入金の取り違えが付く", () => {
    const r = gradePost(task(1, "post"), { debit: [{ account: "loans_receivable", amount: 100000 }], credit: [{ account: "loans_payable", amount: 100000 }] }, accountMap);
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("lender_borrower_confused");
    expect(r.feedback).toContain("普通預金");
  });
  it("左を借入金にした誤答は、これまでどおり同じ誤解", () => {
    const r = gradePost(task(1, "post"), { debit: [{ account: "loans_payable", amount: 100000 }], credit: [{ account: "bank_deposit", amount: 100000 }] }, accountMap);
    expect(r.misconception).toBe("lender_borrower_confused");
  });
});

describe("ステップ3: 利息を受け取る(予想)", () => {
  const predict = task(2, "predict");
  it("資産を減るにすると、利息も貸したお金の戻りの誤解が付き、資産の動きに触れる", () => {
    const r = gradePredict(predict, { asset: "decrease", liability: "none", equity: "increase", revenue: "increase", expense: "none" });
    expect(r.correct).toBe(false);
    expect(r.misconceptions).toEqual(["interest_is_loan_return"]);
    expect(r.feedback).toContain("貸付金は減りません");
    expect(r.feedback).toContain("資産は増えます");
  });
  it("純資産も変わらないにした組み合わせでも、資産の誤りに触れる", () => {
    const r = gradePredict(predict, { asset: "decrease", liability: "none", equity: "none", revenue: "increase", expense: "none" });
    expect(r.misconceptions).toEqual(["interest_is_loan_return"]);
    expect(r.feedback).toContain("貸付金は減りません");
    expect(r.feedback).toContain("純資産も増えます");
  });
  it("資産と収益を変わらないにした誤答は、これまでどおり1文だけ(Issue #624)", () => {
    const r = gradePredict(predict, { asset: "none", liability: "none", equity: "increase", revenue: "none", expense: "none" });
    expect(r.misconceptions).toEqual(["interest_is_loan_return"]);
    expect(r.feedback.split("\n")).toHaveLength(1);
  });
});

describe("ステップ7: 借入金を返す(予想)", () => {
  it("負債を増えるにすると、借入金が減る説明が出る", () => {
    const r = gradePredict(task(6, "predict"), { asset: "decrease", liability: "increase", equity: "none", revenue: "none", expense: "none" });
    expect(r.correct).toBe(false);
    expect(r.misconceptions).toEqual([]);
    expect(r.feedback).toContain("借入金という義務は減ります");
  });
});
