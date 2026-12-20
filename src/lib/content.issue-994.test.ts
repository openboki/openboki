import { describe, expect, it } from "vitest";
import { gradeCalc, type TaskOf } from "./grading";
import { unitMap } from "./content";

// Issue #994: 固定資産の売却 ステップ4(calc)の見出しと問いが「高く売れそう」「売却益はいくら」と益であることを
// 先に言い、損か益かを学習者が数字から判断する場面が単元に無かった。問いを差の符号で損益を判定する形にする
const unit = unitMap.get("depreciation/sale-of-fixed-assets")!;
const step = unit.steps[3];
const task = step.task as TaskOf<"calc">;

describe("固定資産の売却 ステップ4の問い", () => {
  it("見出しと本文が損か益かの結論を先に言わない", () => {
    expect(step.title).not.toContain("高く売れ");
    expect(step.narrative).not.toContain("高く売れそう");
    expect(step.narrative).not.toMatch(/マシンは[^。]*売却益/);
  });

  it("問いは売却損と売却益の両方を挙げ、符号の約束を書く", () => {
    expect(task.type).toBe("calc");
    expect(task.question).not.toContain("固定資産売却益はいくらですか");
    expect(task.question).toContain("固定資産売却損");
    expect(task.question).toContain("固定資産売却益");
    expect(task.question).toContain("損ならマイナス");
  });

  it("益は正の30000が正解で、-30000は損益の取り違えの誤解になる", () => {
    expect(gradeCalc(task, 30000).correct).toBe(true);
    const wrong = gradeCalc(task, -30000);
    expect(wrong.correct).toBe(false);
    expect(wrong.misconception).toBe("sale_gain_loss_confused");
    expect(wrong.feedback).toContain("損ではなく益");
  });

  it("ヒントは符号の決め方を示し、どちらの側かは答えない", () => {
    expect(task.hint).toContain("450,000");
    expect(task.hint).toContain("マイナス");
    expect(task.hint).not.toContain("480,000 − 450,000");
  });
});
