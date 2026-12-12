import { describe, expect, it } from "vitest";
import { type TaskOf, gradeCalc } from "./grading";
import { unitMap } from "./content";

// Issue #846: 計算の課題2つの答えが、問われる前の画面に出ていた。
// ステップ2の答え125,000はステップ1の図の箱に、ステップ5の答え70,000は結果ペインの損益計算書に載っていた
const unit = unitMap.get("merchandise/cost-of-goods-sold")!;

describe("ステップ1: 棚に残った豆", () => {
  it("図の箱とaltは、ステップ2で計算させる売上原価125,000を先に見せない", () => {
    const text = unit.steps[0].narrative;
    expect(text).toContain("type: flow");
    expect(text).not.toContain("125,000");
    expect(text).toContain("売上原価 ?");
  });
});

describe("ステップ5: 決算後のもうけ", () => {
  const task = unit.steps[4].task as TaskOf<"calc">;

  it("本文は結果の損益計算書で確かめる課題として書き、自分で引き算させる口ぶりにしない", () => {
    const text = unit.steps[4].narrative;
    expect(text).toContain("結果の損益計算書で確かめましょう");
    expect(text).not.toContain("改めて[[net_income|当期純利益]]を読んでみましょう");
    expect(text).not.toContain("600,000を引きます");
  });

  it("問いと答え、誤答パターンは変えない", () => {
    expect(task.answer).toBe(70000);
    expect(gradeCalc(task, 70000).correct).toBe(true);
    expect(gradeCalc(task, 63000).misconception).toBe("purchases_equal_cogs");
    expect(gradeCalc(task, 110000).misconception).toBe("prior_profit_in_net_income");
    expect(task.wrong_patterns).toHaveLength(8);
  });
});
