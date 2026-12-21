import { describe, expect, it } from "vitest";
import { unitMap } from "./content";
import { gradeCalc } from "./grading";

// Issue #62: 「負債の合計」に貸借対照表の負債・純資産合計を答えると、汎用文に落ちていた
// (合計は当時1,303,500。#1025で期首の雑損1,000を現金過不足(仮)に戻して1,304,500、#1190で開始残高を前の単元の終わりに合わせて1,203,500)
describe("商品以外の後払いと手付金「いま負債はいくら」", () => {
  it("1,203,500には負債・純資産合計との取り違えだと説明する", () => {
    const step = unitMap
      .get("receivables-and-payables/other-receivables-and-payables")!
      .steps.find((s) => s.title === "いま負債はいくら")!;
    if (step.task.type !== "calc") throw new Error("calcではない");
    const result = gradeCalc(step.task, 1203500);
    expect(result.correct).toBe(false);
    expect(result.feedback).not.toContain("まだ合っていません");
    expect(result.feedback).toContain("負債・純資産合計");
    expect(result.feedback).toContain("資本金");
  });
});
