import { describe, expect, it } from "vitest";
import { accountMap } from "./content";
import { gradeClassify, type TaskOf } from "./grading";

// Issue #627: 「預かったお金、仮のお金」の仕分けで立替金を費用に入れても、
// ステップ4で付けた誤解advance_for_others_is_expenseが付かなかった。
// その仕分けは#1026で立替金を消す記帳に置き換えたので、同じ札と誤解IDの課題をここに置いて採点だけを残す
const task: TaskOf<"classify"> = {
  type: "classify",
  accounts: ["advances_paid", "deposits_received", "suspense_payment", "suspense_receipt"],
  misconceptions: {
    advances_paid: { liability: "advances_deposits_side_confused", expense: "advance_for_others_is_expense" },
    deposits_received: { asset: "advances_deposits_side_confused", revenue: "deposit_is_revenue" },
    suspense_payment: { liability: "advances_deposits_side_confused", expense: "suspense_is_expense" },
    suspense_receipt: { asset: "advances_deposits_side_confused", revenue: "suspense_receipt_is_revenue" },
  },
};

const correct = { advances_paid: "asset", deposits_received: "liability", suspense_payment: "asset", suspense_receipt: "liability" };

describe("立替金・預り金・仮払金・仮受金の仕分け: 立替金を費用に入れると記帳と同じ誤解が付く", () => {
  it("立替金 → 費用", () => {
    const result = gradeClassify(task, { ...correct, advances_paid: "expense" }, accountMap);
    expect(result.correct).toBe(false);
    expect(result.misconceptions).toEqual(["advance_for_others_is_expense"]);
  });

  it("他の3科目の誤解は変わらない", () => {
    expect(gradeClassify(task, { ...correct, deposits_received: "revenue" }, accountMap).misconceptions).toEqual(["deposit_is_revenue"]);
    expect(gradeClassify(task, { ...correct, suspense_payment: "expense" }, accountMap).misconceptions).toEqual(["suspense_is_expense"]);
    expect(gradeClassify(task, { ...correct, suspense_receipt: "revenue" }, accountMap).misconceptions).toEqual(["suspense_receipt_is_revenue"]);
  });
});
