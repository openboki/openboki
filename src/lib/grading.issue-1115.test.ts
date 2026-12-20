import { describe, expect, it } from "vitest";
import { accountMap, unitMap } from "./content";
import { gradePost, type TaskOf } from "./grading";

// Issue #1115: 「期中の売却」のステップ4・7で今年の分の月数を1か月ずれて数えた仕訳に、
// calc(ステップ2・6)と同じ月数の説明が無く「金額をもう一度確かめましょう」だけが出ていた
const AMOUNT_WRONG = "金額をもう一度確かめましょう";

function postTask(index: number): TaskOf<"post"> {
  const unit = unitMap.get("depreciation/sale-during-period");
  if (!unit) throw new Error("単元が無い");
  const task = unit.steps[index].task;
  if (task.type !== "post") throw new Error(`ステップ${index + 1}はpostではない`);
  return task;
}

function machine(depreciation: number, loss: number) {
  return {
    debit: [
      { account: "cash", amount: 400000 },
      { account: "accumulated_depreciation_equipment", amount: 240000 },
      { account: "depreciation_expense", amount: depreciation },
      { account: "loss_on_sale_of_fixed_assets", amount: loss },
    ],
    credit: [{ account: "equipment", amount: 720000 }],
  };
}

function scooter(depreciation: number, gain: number) {
  return {
    debit: [
      { account: "accounts_receivable_other", amount: 210000 },
      { account: "accumulated_depreciation_vehicle", amount: 108000 },
      { account: "depreciation_expense", amount: depreciation },
    ],
    credit: [
      { account: "vehicle", amount: 360000 },
      { account: "gain_on_sale_of_fixed_assets", amount: gain },
    ],
  };
}

describe("期中の売却で月数を数え違えた仕訳", () => {
  it.each([
    ["5か月", 50000, 30000],
    ["7か月", 70000, 10000],
  ])("ステップ4: %sで数えた形に、両端を入れて6か月と説明する", (months, depreciation, loss) => {
    const result = gradePost(postTask(3), machine(depreciation, loss), accountMap);
    expect(result.correct).toBe(false);
    expect(result.misconception).toBeUndefined();
    expect(result.feedback).not.toContain(AMOUNT_WRONG);
    expect(result.feedback).toContain(months);
    expect(result.feedback).toContain("6か月");
    expect(result.feedback).toContain("60,000");
    expect(result.feedback).toContain("20,000");
  });

  it.each([
    ["8か月", 48000, 6000],
    ["10か月", 60000, 18000],
  ])("ステップ7: %sで数えた形に、両端を入れて9か月と説明する", (months, depreciation, gain) => {
    const result = gradePost(postTask(6), scooter(depreciation, gain), accountMap);
    expect(result.correct).toBe(false);
    expect(result.misconception).toBeUndefined();
    expect(result.feedback).not.toContain(AMOUNT_WRONG);
    expect(result.feedback).toContain(months);
    expect(result.feedback).toContain("9か月");
    expect(result.feedback).toContain("54,000");
    expect(result.feedback).toContain("12,000");
  });

  it("ステップ4: 正解の形は月数の説明に当たらず正解のまま", () => {
    expect(gradePost(postTask(3), machine(60000, 20000), accountMap).correct).toBe(true);
  });

  it("ステップ7: 正解の形は月数の説明に当たらず正解のまま", () => {
    expect(gradePost(postTask(6), scooter(54000, 12000), accountMap).correct).toBe(true);
  });
});
