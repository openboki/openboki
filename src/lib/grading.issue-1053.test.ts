import { describe, expect, it } from "vitest";
import { unitMap } from "./content";
import { gradePost } from "./grading";

// Issue #1053: 売れ残りの振替で、ステップ3のあとの仕入の残高147,000をそのまま繰越商品へ移すと、汎用文だけで誤解が付かなかった
describe("売上原価の計算の決算整理仕訳で、仕入の合計や売上原価を振替の金額にする", () => {
  const unit = unitMap.get("merchandise/cost-of-goods-sold")!;
  const beginning = unit.steps[2].task;
  const ending = unit.steps[3].task;
  if (beginning.type !== "post" || ending.type !== "post") throw new Error("postではない");

  it("ステップ4で147,000を繰越商品へ移すと、売れた分まで戻していると言う(inventory_add_subtract_confused)", () => {
    const result = gradePost(ending, {
      debit: [{ account: "merchandise_inventory", amount: 147000 }],
      credit: [{ account: "purchases", amount: 147000 }],
    });
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("inventory_add_subtract_confused");
    expect(result.feedback).toContain("147,000");
    expect(result.feedback).toContain("22,000");
    expect(result.feedback).not.toContain("科目は合っています。金額をもう一度確かめましょう。");
  });

  it("ステップ3で売上原価125,000を仕入に入れると、その数字が何かを言う", () => {
    const result = gradePost(beginning, {
      debit: [{ account: "purchases", amount: 125000 }],
      credit: [{ account: "merchandise_inventory", amount: 125000 }],
    });
    expect(result.correct).toBe(false);
    expect(result.feedback).toContain("売上原価");
    expect(result.feedback).toContain("15,000");
    expect(result.feedback).not.toContain("科目は合っています。金額をもう一度確かめましょう。");
  });

  it("ステップ3で振替後の仕入の合計147,000を入れると、繰越商品にあるのは15,000だけだと言う", () => {
    const result = gradePost(beginning, {
      debit: [{ account: "purchases", amount: 147000 }],
      credit: [{ account: "merchandise_inventory", amount: 147000 }],
    });
    expect(result.correct).toBe(false);
    expect(result.feedback).toContain("147,000");
    expect(result.feedback).toContain("15,000");
    expect(result.feedback).not.toContain("科目は合っています。金額をもう一度確かめましょう。");
  });

  it("ステップ4の15,000と125,000は変わらず個別文", () => {
    expect(
      gradePost(ending, {
        debit: [{ account: "merchandise_inventory", amount: 15000 }],
        credit: [{ account: "purchases", amount: 15000 }],
      }).misconception,
    ).toBe("inventory_add_subtract_confused");
    expect(
      gradePost(ending, {
        debit: [{ account: "merchandise_inventory", amount: 125000 }],
        credit: [{ account: "purchases", amount: 125000 }],
      }).feedback,
    ).toContain("125,000は売れた分の仕入値");
  });
});
