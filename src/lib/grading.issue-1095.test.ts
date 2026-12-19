import { describe, expect, it } from "vitest";
import { unitMap } from "./content";
import { gradeCalc, type TaskOf } from "./grading";

// Issue #1095: 「定額法」ステップ8で軽バンの帳簿価額を問われて、累計額300,000や取得原価1,200,000を答えると、
// 汎用文「計算の式と、使う数字をもう一度確かめましょう」だけが出ていた
const GENERIC = /計算の式と、使う数字をもう一度確かめましょう/;

function step8(): TaskOf<"calc"> {
  const unit = unitMap.get("depreciation/straight-line");
  if (!unit) throw new Error("単元が無い");
  const task = unit.steps[7].task;
  if (task.type !== "calc") throw new Error("ステップ8はcalcではない");
  if (task.answer !== 900000) throw new Error("ステップ8は2年目の帳簿価額ではない");
  return task;
}

describe("2年目の帳簿価額の誤答(定額法 ステップ8)", () => {
  it("累計額300,000を答えると、帳簿価額は取得原価から累計額を引いた残りだと説明する", () => {
    const result = gradeCalc(step8(), 300000);
    expect(result.correct).toBe(false);
    expect(result.misconception).toBeUndefined();
    expect(result.feedback).not.toMatch(GENERIC);
    expect(result.feedback).toContain("累計額");
    expect(result.feedback).toContain("取得原価");
  });

  it("取得原価1,200,000を答えると、勘定は取得原価のまま残るが帳簿価額は累計額を引いた額だと説明する", () => {
    const result = gradeCalc(step8(), 1200000);
    expect(result.correct).toBe(false);
    expect(result.misconception).toBeUndefined();
    expect(result.feedback).not.toMatch(GENERIC);
    expect(result.feedback).toContain("取得原価");
    expect(result.feedback).toContain("累計額");
  });

  it("定義済みの誤答1,100,000は従来どおり1年目の帳簿価額として説明する", () => {
    const result = gradeCalc(step8(), 1100000);
    expect(result.correct).toBe(false);
    expect(result.feedback).toContain("1年目の決算を終えたときの帳簿価額");
  });
});
