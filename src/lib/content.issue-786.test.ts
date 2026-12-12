import { describe, expect, it } from "vitest";
import { unitMap } from "./content";
import { type TaskOf, gradeCalc } from "./grading";

// Issue #786: 「結果の表を見ずに計算して」と求める金額が、その課題より前のステップの本文や正解の文に書かれていた。
// 計算で求めさせる金額は、その課題に答えるまで出さない(誤答の説明に正解の金額を書かない#182と同じ考え)
const targets = ["cash-and-deposits/checking-account", "cash-and-deposits/petty-cash"];

describe.each(targets)("%s", (unitId) => {
  const unit = unitMap.get(unitId)!;
  const calcIndex = unit.steps.findIndex((s) => s.task?.type === "calc");
  const calc = unit.steps[calcIndex].task as TaskOf<"calc">;

  it("calcの答えが、手前のステップの本文・正解の文・ヒントに出ない", () => {
    const shown = calc.answer.toLocaleString("ja-JP");
    unit.steps.slice(0, calcIndex).forEach((step, i) => {
      const task = step.task;
      const texts = [step.narrative, task && "hint" in task ? task.hint : undefined, task && "success" in task ? task.success : undefined];
      for (const text of texts) expect(text ?? "", `ステップ${i + 1}「${step.title}」`).not.toContain(shown);
    });
  });

  it("calcの誤答パターンは誤解IDを返すか、省略の理由を持つ", () => {
    expect(calc.wrong_patterns.length).toBeGreaterThan(0);
    for (const pattern of calc.wrong_patterns) {
      const result = gradeCalc(calc, pattern.match);
      expect(result.correct).toBe(false);
      expect(result.feedback).toBe(pattern.feedback);
      if (pattern.misconception) expect(result.misconception).toBe(pattern.misconception);
      else expect(pattern.no_misconception, `誤答${pattern.match}`).toBeTruthy();
    }
  });
});
