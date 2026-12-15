import { describe, expect, it } from "vitest";
import { unitMap } from "./content";
import { gradeCalc, gradePost, gradePredict, type TaskOf } from "./grading";

// Issue #1024: 小切手で払うのステップ3・4・5・6で、この単元が持つ誤解で説明できる誤答に汎用文しか出なかった
const unit = unitMap.get("cash-and-deposits/checking-account")!;
const predictTask = unit.steps.find((s) => s.task?.type === "predict")!.task as TaskOf<"predict">;
const purchaseTask = unit.steps.find((s) => s.task?.type === "post" && s.task.answer.debit[0].account === "purchases")!.task as TaskOf<"post">;
const receivedTask = unit.steps.find((s) => s.task?.type === "post" && s.task.answer.credit[0].account === "sales")!.task as TaskOf<"post">;
const calcTask = unit.steps.find((s) => s.task?.type === "calc")!.task as TaskOf<"calc">;

describe("小切手で払うの誤答に単元が持つ誤解が付く", () => {
  it("ステップ3: 純資産「減る」の予想は、お金を払うと元手が減る", () => {
    const r = gradePredict(predictTask, { asset: "decrease", liability: "decrease", equity: "decrease", revenue: "none", expense: "none" });
    expect(r.correct).toBe(false);
    expect(r.misconceptions).toEqual(["payment_reduces_capital"]);
    expect(r.feedback).not.toContain("予想と実際の動きが違いました");
  });
  it("ステップ3: 費用「増える」だけなら従来どおり買掛金の支払いを仕入と見る誤解のまま", () => {
    const r = gradePredict(predictTask, { asset: "decrease", liability: "decrease", equity: "none", revenue: "none", expense: "increase" });
    expect(r.misconceptions).toEqual(["payable_payment_is_purchase"]);
  });
  it("ステップ4: 仕入25,000 / 未払金25,000は、小切手を渡しても支払いは済んでいない", () => {
    const r = gradePost(purchaseTask, { debit: [{ account: "purchases", amount: 25000 }], credit: [{ account: "accounts_payable_other", amount: 25000 }] });
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("issued_check_leaves_payable");
  });
  it("ステップ5: 当座借越30,000 / 売上30,000は、当座借越も預金の仲間", () => {
    const r = gradePost(receivedTask, { debit: [{ account: "bank_overdraft", amount: 30000 }], credit: [{ account: "sales", amount: 30000 }] });
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("overdraft_is_deposit");
  });
  it("ステップ6: 200,000は、引き落とされるまで当座預金は減らない", () => {
    const r = gradeCalc(calcTask, 200000);
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("check_reduces_deposit_at_clearing");
    expect(r.feedback).toContain("200,000 − 60,000 − 25,000");
  });
  it("ステップ6: 正解の115,000は正解のまま", () => {
    expect(gradeCalc(calcTask, 115000).correct).toBe(true);
  });
});
