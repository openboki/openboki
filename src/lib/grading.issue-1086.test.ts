import { describe, expect, it } from "vitest";
import { accountMap, unitMap } from "./content";
import { gradePost, type TaskOf } from "./grading";

// Issue #1086: 「期中の売却」で売却の差額を雑損・雑益に書くと、前の単元(#777)では付く誤解が付かず汎用文だけが出ていた
const GENERIC = "5つの要素の動きは合っています";

function postTask(index: number): TaskOf<"post"> {
  const unit = unitMap.get("depreciation/sale-during-period");
  if (!unit) throw new Error("単元が無い");
  const task = unit.steps[index].task;
  if (task.type !== "post") throw new Error(`ステップ${index + 1}はpostではない`);
  return task;
}

describe("期中の売却の差額を雑損・雑益に書く誤答", () => {
  it("ステップ4: 差額を雑損に書くと、原因がはっきりしているので固定資産売却損と説明する", () => {
    const result = gradePost(
      postTask(3),
      {
        debit: [
          { account: "cash", amount: 400000 },
          { account: "accumulated_depreciation_equipment", amount: 240000 },
          { account: "depreciation_expense", amount: 60000 },
          { account: "miscellaneous_loss", amount: 20000 },
        ],
        credit: [{ account: "equipment", amount: 720000 }],
      },
      accountMap,
    );
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("sale_difference_as_miscellaneous");
    expect(result.feedback).not.toContain(GENERIC);
    expect(result.feedback).toContain("420,000");
    expect(result.feedback).toContain("固定資産売却損");
  });

  it("ステップ7: 差額を雑益に書くと、原因がはっきりしているので固定資産売却益と説明する", () => {
    const result = gradePost(
      postTask(6),
      {
        debit: [
          { account: "accounts_receivable_other", amount: 210000 },
          { account: "accumulated_depreciation_vehicle", amount: 108000 },
          { account: "depreciation_expense", amount: 54000 },
        ],
        credit: [
          { account: "vehicle", amount: 360000 },
          { account: "miscellaneous_gain", amount: 12000 },
        ],
      },
      accountMap,
    );
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("sale_difference_as_miscellaneous");
    expect(result.feedback).not.toContain(GENERIC);
    expect(result.feedback).toContain("198,000");
    expect(result.feedback).toContain("固定資産売却益");
  });
});
