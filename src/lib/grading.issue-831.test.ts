import { describe, expect, it } from "vitest";
import { type TaskOf, gradePost } from "./grading";
import { unitMap } from "./content";

// Issue #831: 「固定資産の売却」で資産を帳簿価額で右に消し、累計額も左で消して差を売却益にすると、
// ステップ3は「売却益ではなく売却損」、ステップ5は「累計額も左で消しましょう」と、累計額を2回引いた誤りと違う説明が出ていた
function task(index: number) {
  const t = unitMap.get("depreciation/sale-of-fixed-assets")!.steps[index].task;
  if (t.type !== "post") throw new Error("postではない");
  return t as TaskOf<"post">;
}

describe("資産を帳簿価額で消したうえで累計額も消す仕訳", () => {
  it("ステップ3(軽バン): 車両運搬具900,000と累計額300,000を両方消すと「資産は帳簿価額で載っている」が付き、2回引いていることを言う", () => {
    const result = gradePost(task(2), {
      debit: [
        { account: "cash", amount: 850000 },
        { account: "accumulated_depreciation_vehicle", amount: 300000 },
      ],
      credit: [
        { account: "vehicle", amount: 900000 },
        { account: "gain_on_sale_of_fixed_assets", amount: 250000 },
      ],
    });
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("asset_carried_at_book_value");
    expect(result.feedback).toContain("2回引く");
    expect(result.feedback).toContain("1,200,000");
    expect(result.feedback).not.toContain("売却益ではなく固定資産売却損");
  });

  it("ステップ5(マシン): 備品450,000と累計額150,000を両方消すと「資産は帳簿価額で載っている」が付き、2回引いていることを言う", () => {
    const result = gradePost(task(4), {
      debit: [
        { account: "accounts_receivable_other", amount: 480000 },
        { account: "accumulated_depreciation_equipment", amount: 150000 },
      ],
      credit: [
        { account: "equipment", amount: 450000 },
        { account: "gain_on_sale_of_fixed_assets", amount: 180000 },
      ],
    });
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("asset_carried_at_book_value");
    expect(result.feedback).toContain("2回引く");
    expect(result.feedback).toContain("600,000");
    expect(result.feedback).not.toContain("累計額150,000も左で消しましょう");
  });
});

describe("期中の売却でも、売る日の帳簿価額で消したうえで累計額も消す仕訳に同じ誤解が付く", () => {
  function duringPeriod(index: number) {
    const t = unitMap.get("depreciation/sale-during-period")!.steps[index].task;
    if (t.type !== "post") throw new Error("postではない");
    return t as TaskOf<"post">;
  }

  it("ステップ4(マシン): 備品420,000と累計額240,000を両方消して差を売却益にすると「売却損に変えましょう」ではなく2回引いていることを言う", () => {
    const result = gradePost(duringPeriod(3), {
      debit: [
        { account: "cash", amount: 400000 },
        { account: "accumulated_depreciation_equipment", amount: 240000 },
        { account: "depreciation_expense", amount: 60000 },
      ],
      credit: [
        { account: "equipment", amount: 420000 },
        { account: "gain_on_sale_of_fixed_assets", amount: 280000 },
      ],
    });
    expect(result.misconception).toBe("asset_carried_at_book_value");
    expect(result.feedback).toContain("2回引く");
    expect(result.feedback).toContain("720,000");
  });

  it("ステップ7(スクーター): 車両運搬具198,000と累計額108,000を両方消すと「累計額は左で消しましょう」ではなく2回引いていることを言う", () => {
    const result = gradePost(duringPeriod(6), {
      debit: [
        { account: "accounts_receivable_other", amount: 210000 },
        { account: "accumulated_depreciation_vehicle", amount: 108000 },
        { account: "depreciation_expense", amount: 54000 },
      ],
      credit: [
        { account: "vehicle", amount: 198000 },
        { account: "gain_on_sale_of_fixed_assets", amount: 174000 },
      ],
    });
    expect(result.misconception).toBe("asset_carried_at_book_value");
    expect(result.feedback).toContain("2回引く");
    expect(result.feedback).toContain("360,000");
  });

  it("ステップ4: 今年の分まで累計額に含めて消す形は、これまでどおり「売った日までの減価償却を忘れる」のまま", () => {
    const result = gradePost(duringPeriod(3), {
      debit: [
        { account: "cash", amount: 400000 },
        { account: "accumulated_depreciation_equipment", amount: 300000 },
        { account: "depreciation_expense", amount: 60000 },
      ],
      credit: [
        { account: "equipment", amount: 420000 },
        { account: "gain_on_sale_of_fixed_assets", amount: 340000 },
      ],
    });
    expect(result.misconception).toBe("sale_ignores_current_depreciation");
  });
});

describe("累計額を消さずに帳簿価額で消す既存の形は変わらない", () => {
  it("ステップ3: 車両運搬具900,000だけ消すと「売っても累計額を残す」が付く", () => {
    const result = gradePost(task(2), {
      debit: [
        { account: "cash", amount: 850000 },
        { account: "loss_on_sale_of_fixed_assets", amount: 50000 },
      ],
      credit: [{ account: "vehicle", amount: 900000 }],
    });
    expect(result.misconception).toBe("accumulated_depreciation_left_on_sale");
  });

  it("ステップ5: 備品450,000だけ消すと「売っても累計額を残す」が付く", () => {
    const result = gradePost(task(4), {
      debit: [{ account: "accounts_receivable_other", amount: 480000 }],
      credit: [
        { account: "equipment", amount: 450000 },
        { account: "gain_on_sale_of_fixed_assets", amount: 30000 },
      ],
    });
    expect(result.misconception).toBe("accumulated_depreciation_left_on_sale");
  });
});
