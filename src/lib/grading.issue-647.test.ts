import { describe, expect, it } from "vitest";
import { type TaskOf, gradePost } from "./grading";
import { unitMap } from "./content";

// Issue #647: 期中の売却で、備品・車両運搬具を期首の帳簿価額(480,000 / 252,000)で消して累計額を帳簿に残す仕訳に、
// 「売っても累計額を残す」が付かず「使っている科目を見直しましょう」の汎用文だけが出ていた
const GENERIC = "使っている科目を見直しましょう";

function task(index: number) {
  const t = unitMap.get("depreciation/sale-during-period")!.steps[index].task;
  if (t.type !== "post") throw new Error("postではない");
  return t as TaskOf<"post">;
}

describe("期首の帳簿価額で資産を消して累計額を残す仕訳", () => {
  it("ステップ4(マシン): 備品480,000で消すと「売っても累計額を残す」が付き、取得原価と累計額の消し方を示す", () => {
    const result = gradePost(task(3), {
      debit: [
        { account: "cash", amount: 400000 },
        { account: "depreciation_expense", amount: 60000 },
        { account: "loss_on_sale_of_fixed_assets", amount: 20000 },
      ],
      credit: [{ account: "equipment", amount: 480000 }],
    });
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("accumulated_depreciation_left_on_sale");
    expect(result.feedback).not.toContain(GENERIC);
    expect(result.feedback).toContain("720,000");
    expect(result.feedback).toContain("240,000");
  });

  it("ステップ7(スクーター): 車両運搬具252,000で消すと「売っても累計額を残す」が付き、取得原価と累計額の消し方を示す", () => {
    const result = gradePost(task(6), {
      debit: [
        { account: "accounts_receivable_other", amount: 210000 },
        { account: "depreciation_expense", amount: 54000 },
      ],
      credit: [
        { account: "vehicle", amount: 252000 },
        { account: "gain_on_sale_of_fixed_assets", amount: 12000 },
      ],
    });
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("accumulated_depreciation_left_on_sale");
    expect(result.feedback).not.toContain(GENERIC);
    expect(result.feedback).toContain("360,000");
    expect(result.feedback).toContain("108,000");
  });
});

describe("売る日の帳簿価額で消す既存の形は変わらない", () => {
  it("ステップ4: 備品420,000で消す形にも同じ誤解が付く", () => {
    const result = gradePost(task(3), {
      debit: [
        { account: "cash", amount: 400000 },
        { account: "loss_on_sale_of_fixed_assets", amount: 20000 },
      ],
      credit: [{ account: "equipment", amount: 420000 }],
    });
    expect(result.misconception).toBe("accumulated_depreciation_left_on_sale");
  });

  it("ステップ7: 車両運搬具198,000で消す形にも同じ誤解が付く", () => {
    const result = gradePost(task(6), {
      debit: [{ account: "accounts_receivable_other", amount: 210000 }],
      credit: [
        { account: "vehicle", amount: 198000 },
        { account: "gain_on_sale_of_fixed_assets", amount: 12000 },
      ],
    });
    expect(result.misconception).toBe("accumulated_depreciation_left_on_sale");
  });
});
