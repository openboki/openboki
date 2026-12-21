import { describe, expect, it } from "vitest";
import { unitMap } from "./content";
import { gradePost, type TaskOf } from "./grading";

// Issue #1213: 期中の売却 ステップ4で備品を帳簿価額420,000で消し、差を固定資産売却益にして記帳すると、
// 売却益と売却損の取り違え(sale_gain_loss_confused)だけが付き、累計額を残した誤りに触れなかった
const unit = unitMap.get("depreciation/sale-during-period")!;
const task = unit.steps[3].task as TaskOf<"post">;

describe("期中の売却 ステップ4で備品を帳簿価額で消して売却益を書く", () => {
  it("現金400,000・減価償却費60,000 / 備品420,000・売却益40,000は累計額を残した誤解を返す", () => {
    const r = gradePost(task, {
      debit: [
        { account: "cash", amount: 400000 },
        { account: "depreciation_expense", amount: 60000 },
      ],
      credit: [
        { account: "equipment", amount: 420000 },
        { account: "gain_on_sale_of_fixed_assets", amount: 40000 },
      ],
    });
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("accumulated_depreciation_left_on_sale");
    expect(r.feedback).toContain("取得原価の720,000");
    expect(r.feedback).not.toContain("売却益ではなく固定資産売却損を左に書きます");
  });
  it("期首の帳簿価額480,000で消して売却益を書いても同じ誤解を返す", () => {
    const r = gradePost(task, {
      debit: [
        { account: "cash", amount: 400000 },
        { account: "accumulated_depreciation_equipment", amount: 240000 },
        { account: "depreciation_expense", amount: 60000 },
      ],
      credit: [
        { account: "equipment", amount: 480000 },
        { account: "gain_on_sale_of_fixed_assets", amount: 220000 },
      ],
    });
    expect(r.misconception).toBe("accumulated_depreciation_left_on_sale");
    expect(r.feedback).toContain("取得原価の720,000");
  });
  it("累計額も左で消した備品420,000・売却益は、従来どおり帳簿価額で消す誤解のまま", () => {
    const r = gradePost(task, {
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
    expect(r.misconception).toBe("asset_carried_at_book_value");
  });
  it("備品720,000で消して差を売却益にした形は、従来どおり売却益と売却損の取り違えのまま", () => {
    const r = gradePost(task, {
      debit: [
        { account: "cash", amount: 400000 },
        { account: "accumulated_depreciation_equipment", amount: 240000 },
        { account: "depreciation_expense", amount: 60000 },
        { account: "gain_on_sale_of_fixed_assets", amount: 20000 },
      ],
      credit: [{ account: "equipment", amount: 720000 }],
    });
    expect(r.misconception).toBe("sale_gain_loss_confused");
  });
});
