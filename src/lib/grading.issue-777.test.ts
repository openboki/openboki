import { describe, expect, it } from "vitest";
import { accountMap, unitMap } from "./content";
import { gradePost, type TaskOf } from "./grading";

// Issue #777: 「固定資産の売却」で売却の差を雑損・雑益に書く、軽バンの代金を未収入金にすると汎用文だけが出ていた
const GENERIC = "5つの要素の動きは合っています";

function postTask(index: number): TaskOf<"post"> {
  const unit = unitMap.get("depreciation/sale-of-fixed-assets");
  if (!unit) throw new Error("単元が無い");
  const task = unit.steps[index].task;
  if (task.type !== "post") throw new Error(`ステップ${index + 1}はpostではない`);
  return task;
}

describe("固定資産の売却の差を雑損・雑益に書く誤答", () => {
  it("ステップ3: 差を雑損に書くと、原因がはっきりしているので固定資産売却損と説明する", () => {
    const result = gradePost(
      postTask(2),
      {
        debit: [
          { account: "cash", amount: 850000 },
          { account: "accumulated_depreciation_vehicle", amount: 300000 },
          { account: "miscellaneous_loss", amount: 50000 },
        ],
        credit: [{ account: "vehicle", amount: 1200000 }],
      },
      accountMap,
    );
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("sale_difference_as_miscellaneous");
    expect(result.feedback).not.toContain(GENERIC);
    expect(result.feedback).toContain("固定資産売却損");
  });

  it("ステップ5: 差を雑益に書くと、原因がはっきりしているので固定資産売却益と説明する", () => {
    const result = gradePost(
      postTask(4),
      {
        debit: [
          { account: "accounts_receivable_other", amount: 480000 },
          { account: "accumulated_depreciation_equipment", amount: 150000 },
        ],
        credit: [
          { account: "equipment", amount: 600000 },
          { account: "miscellaneous_gain", amount: 30000 },
        ],
      },
      accountMap,
    );
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("sale_difference_as_miscellaneous");
    expect(result.feedback).not.toContain(GENERIC);
    expect(result.feedback).toContain("固定資産売却益");
  });
});

describe("固定資産の売却で軽バンの代金を未収入金にする誤答", () => {
  it("ステップ3: きょう現金で受け取っていると説明し、誤解は付けない", () => {
    const result = gradePost(
      postTask(2),
      {
        debit: [
          { account: "accounts_receivable_other", amount: 850000 },
          { account: "accumulated_depreciation_vehicle", amount: 300000 },
          { account: "loss_on_sale_of_fixed_assets", amount: 50000 },
        ],
        credit: [{ account: "vehicle", amount: 1200000 }],
      },
      accountMap,
    );
    expect(result.correct).toBe(false);
    expect(result.misconception).toBeUndefined();
    expect(result.feedback).not.toContain(GENERIC);
    expect(result.feedback).toContain("現金");
  });
});
