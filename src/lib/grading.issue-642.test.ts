import { describe, expect, it } from "vitest";
import { unitMap } from "./content";
import { gradePost } from "./grading";

// Issue #642: 固定資産の売却で、軽バンを備品と書く誤答に「車も備品」が付かず、
// マシンを車両運搬具と書く誤答に向きの逆な「車も備品」が付いていた
const UNIT = "depreciation/sale-of-fixed-assets";
const GENERIC = "使っている科目を見直しましょう";

const postTask = (index: number) => {
  const t = unitMap.get(UNIT)!.steps[index].task;
  if (t.type !== "post") throw new Error("postではない");
  return t;
};

describe("備品と車両運搬具の取り違え", () => {
  it("ステップ3: 軽バンを右に備品と書くと「車も備品」が付き、車両運搬具を指す", () => {
    const result = gradePost(postTask(2), {
      debit: [
        { account: "cash", amount: 850000 },
        { account: "accumulated_depreciation_vehicle", amount: 300000 },
        { account: "loss_on_sale_of_fixed_assets", amount: 50000 },
      ],
      credit: [{ account: "equipment", amount: 1200000 }],
    });
    expect(result.correct).toBe(false);
    expect(result.feedback).not.toContain(GENERIC);
    expect(result.misconception).toBe("vehicle_is_equipment");
    expect(result.feedback).toContain("車両運搬具");
  });

  it("ステップ5: マシンを右に車両運搬具と書くと、備品を指す説明は出るが「車も備品」は付かない", () => {
    const result = gradePost(postTask(4), {
      debit: [
        { account: "accounts_receivable_other", amount: 480000 },
        { account: "accumulated_depreciation_equipment", amount: 150000 },
      ],
      credit: [
        { account: "vehicle", amount: 600000 },
        { account: "gain_on_sale_of_fixed_assets", amount: 30000 },
      ],
    });
    expect(result.correct).toBe(false);
    expect(result.feedback).toContain("備品");
    expect(result.misconception).toBeUndefined();
  });
});
