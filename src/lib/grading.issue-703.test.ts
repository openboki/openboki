import { describe, expect, it } from "vitest";
import { accountMap, unitMap } from "./content";
import { gradeClassify } from "./grading";

// Issue #703: 「細かい支払いを任せる」ステップ8の仕分けで通信費・旅費交通費を資産の箱に入れても、
// task.misconceptionsが小口現金 → 費用の1件だけで誤解が付かなかった
const classifyTask = () => {
  const t = unitMap.get("cash-and-deposits/petty-cash")!.steps.find((s) => s.task.type === "classify")!.task;
  if (t.type !== "classify") throw new Error("classifyではない");
  return t;
};

const correct = { petty_cash: "asset", travel_expense: "expense", communication_expense: "expense", checking_account: "asset" };

describe("細かい支払いを任せる ステップ8: 費用を別の箱に入れると取り違えの型が付く", () => {
  it("すべて資産に入れると費用と資産の混同が付く(Issueの再現)", () => {
    const result = gradeClassify(classifyTask(), { ...correct, travel_expense: "asset", communication_expense: "asset" }, accountMap);
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("expense_as_asset");
    expect(result.misconceptions).toEqual(["expense_as_asset"]);
  });

  it("通信費 → 負債は費用と負債の混同、通信費 → 純資産は元手を直接減らす誤解", () => {
    expect(gradeClassify(classifyTask(), { ...correct, communication_expense: "liability" }, accountMap).misconceptions).toEqual(["expense_as_liability"]);
    expect(gradeClassify(classifyTask(), { ...correct, communication_expense: "equity" }, accountMap).misconceptions).toEqual(["payment_reduces_capital"]);
  });

  it("旅費交通費も通信費と同じ型が付く", () => {
    expect(gradeClassify(classifyTask(), { ...correct, travel_expense: "asset" }, accountMap).misconceptions).toEqual(["expense_as_asset"]);
    expect(gradeClassify(classifyTask(), { ...correct, travel_expense: "liability" }, accountMap).misconceptions).toEqual(["expense_as_liability"]);
    expect(gradeClassify(classifyTask(), { ...correct, travel_expense: "equity" }, accountMap).misconceptions).toEqual(["payment_reduces_capital"]);
  });

  it("当座預金 → 負債は当座借越との取り違え、小口現金 → 費用は渡した時点で費用の誤解", () => {
    expect(gradeClassify(classifyTask(), { ...correct, checking_account: "liability" }, accountMap).misconceptions).toEqual(["checking_account_is_debt"]);
    expect(gradeClassify(classifyTask(), { ...correct, petty_cash: "expense" }, accountMap).misconceptions).toEqual(["petty_cash_is_expense"]);
  });

  it("正解なら誤解は付かない", () => {
    expect(gradeClassify(classifyTask(), correct, accountMap).correct).toBe(true);
  });
});
