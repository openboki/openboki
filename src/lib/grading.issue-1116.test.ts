import { describe, expect, it } from "vitest";
import { unitMap } from "./content";
import { gradeCalc, type TaskOf } from "./grading";

// Issue #1116: 「期中の売却」のステップ3・6で、本文が名前を付けて示した途中の値
// (累計額240,000・今年の分60,000、期首の帳簿価額252,000・1年分72,000)を答えると、
// 汎用文「計算の式と、使う数字をもう一度確かめましょう」だけが出ていた
const GENERIC = /計算の式と、使う数字をもう一度確かめましょう/;

function calcStep(index: number, answer: number): TaskOf<"calc"> {
  const unit = unitMap.get("depreciation/sale-during-period");
  if (!unit) throw new Error("単元が無い");
  const task = unit.steps[index].task;
  if (task.type !== "calc") throw new Error(`ステップ${index + 1}はcalcではない`);
  if (task.answer !== answer) throw new Error(`ステップ${index + 1}の答えが${answer}ではない`);
  return task;
}

describe("売る日の帳簿価額の誤答(期中の売却 ステップ3)", () => {
  it("累計額240,000を答えると、前の決算までの累計額だと言って取得原価から引くよう促す", () => {
    const result = gradeCalc(calcStep(2, 420000), 240000);
    expect(result.correct).toBe(false);
    expect(result.misconception).toBeUndefined();
    expect(result.feedback).not.toMatch(GENERIC);
    expect(result.feedback).toContain("累計額");
    expect(result.feedback).toContain("取得原価");
  });

  it("今年の分60,000を答えると、今年の分の減価償却費だと言って取得原価から引くよう促す", () => {
    const result = gradeCalc(calcStep(2, 420000), 60000);
    expect(result.correct).toBe(false);
    expect(result.misconception).toBeUndefined();
    expect(result.feedback).not.toMatch(GENERIC);
    expect(result.feedback).toContain("今年の分");
    expect(result.feedback).toContain("取得原価");
  });

  it("定義済みの誤答480,000は従来どおり期首の帳簿価額として説明する", () => {
    const result = gradeCalc(calcStep(2, 420000), 480000);
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("sale_ignores_current_depreciation");
    expect(result.feedback).toContain("期首");
  });
});

describe("スクーターの売却益の誤答(期中の売却 ステップ6)", () => {
  it("期首の帳簿価額252,000を答えると、期首の帳簿価額だと言って9か月分を引くよう促す", () => {
    const result = gradeCalc(calcStep(5, 12000), 252000);
    expect(result.correct).toBe(false);
    expect(result.misconception).toBeUndefined();
    expect(result.feedback).not.toMatch(GENERIC);
    expect(result.feedback).toContain("期首の帳簿価額");
    expect(result.feedback).toContain("9か月");
  });

  it("1年分の減価償却費72,000を答えると、1年分だと言って使ったのは9か月だと伝える", () => {
    const result = gradeCalc(calcStep(5, 12000), 72000);
    expect(result.correct).toBe(false);
    expect(result.misconception).toBeUndefined();
    expect(result.feedback).not.toMatch(GENERIC);
    expect(result.feedback).toContain("1年分");
    expect(result.feedback).toContain("9か月");
  });

  it("定義済みの誤答198,000は従来どおり売る日の帳簿価額として説明する", () => {
    const result = gradeCalc(calcStep(5, 12000), 198000);
    expect(result.correct).toBe(false);
    expect(result.misconception).toBeUndefined();
    expect(result.feedback).toContain("売る日の帳簿価額");
  });
});
