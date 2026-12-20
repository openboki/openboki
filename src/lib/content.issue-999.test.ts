import { describe, expect, it } from "vitest";
import { type TaskOf, gradeCalc } from "./grading";
import { unitMap } from "./content";

// Issue #999: ステップ4の計算の答え40,000が結果の損益計算書に出ていて、本文が「読んでみましょう」と写すよう指示していた。
// 「お金が動いた日に書く決まりだったら」の対比で問い、表に無い20,000を答えさせる
const unit = unitMap.get("merchandise/credit-transactions")!;
const step = unit.steps[3];
const task = step.task as TaskOf<"calc">;

describe("ステップ4: ここまでのもうけ", () => {
  it("本文は答える前に結果の表を読ませず、売上に入っている理由も先に言わない", () => {
    expect(step.narrative).not.toContain("当期純利益]]を読んでみましょう");
    expect(step.narrative).not.toContain("もう売上に入っています");
    expect(step.narrative).toContain("結果の表には出てこない");
  });

  it("問いは対比で、答えは結果の表に出ない20,000", () => {
    expect(task.question).toContain("決まりだったら");
    expect(task.answer).toBe(20000);
    expect(gradeCalc(task, 20000).correct).toBe(true);
  });

  it("表の当期純利益40,000を写すと不正解で、実際の数字だと伝える", () => {
    const r = gradeCalc(task, 40000);
    expect(r.correct).toBe(false);
    expect(r.misconception).toBeUndefined();
    expect(r.feedback).toContain("実際の当期純利益");
  });

  it("掛けの片方だけを外した答えには、代金が動いたと思う誤解が付く", () => {
    expect(gradeCalc(task, -20000).misconception).toBe("credit_purchase_paid_in_cash");
    expect(gradeCalc(task, 80000).misconception).toBe("receivable_is_cash");
  });

  it("読み違いや引き忘れの誤答は、汎用文に落ちない", () => {
    for (const v of [230000, 170000, 120000, 70000, 60000]) {
      const r = gradeCalc(task, v);
      expect(r.correct, String(v)).toBe(false);
      expect(r.misconception, String(v)).toBeUndefined();
      expect(r.feedback, String(v)).not.toContain("計算の式と、使う数字をもう一度確かめましょう");
    }
  });

  it("成功文で実際の40,000と並べ、結果の表で確かめる指示はここに置く", () => {
    expect(task.success).toContain("結果の損益計算書で実際の当期純利益を読んでみましょう");
    expect(task.success).toContain("40,000");
  });
});
