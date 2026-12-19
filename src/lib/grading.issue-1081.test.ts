import { describe, expect, it } from "vitest";
import { accountMap, unitMap } from "./content";
import { gradeClassify } from "./grading";

// Issue #1081: 売れ残りと売上原価の仕分けで、前の単元で誤解を付けている取り違え(売上→負債、売掛金→負債)に誤解が付かなかった
const classifyTask = () => {
  const t = unitMap.get("merchandise/cost-of-goods-sold")!.steps.find((s) => s.task.type === "classify")!.task;
  if (t.type !== "classify") throw new Error("classifyではない");
  return t;
};

const correct = { merchandise_inventory: "asset", purchases: "expense", sales: "revenue", accounts_receivable: "asset" };

describe("売れ残りと売上原価 ステップ6: 前の単元と同じ取り違えに同じ誤解が付く", () => {
  it.each([
    ["売上 → 負債", "sales", "liability", "sale_proceeds_as_capital_or_loan"],
    ["売掛金 → 負債", "accounts_receivable", "liability", "receivable_payable_confused"],
  ])("%s", (_label, account, wrong, misconception) => {
    const result = gradeClassify(classifyTask(), { ...correct, [account]: wrong }, accountMap);
    expect(result.correct).toBe(false);
    expect(result.misconceptions).toEqual([misconception]);
  });
});
