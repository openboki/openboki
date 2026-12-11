import { describe, expect, it } from "vitest";
import { unitMap } from "./content";
import { gradePost } from "./grading";

// Issue #795: 「預かったお金、仮のお金」ステップ4で、立替金の代わりに貸付金を借方に書くと、
// 貸付金との違いに触れる説明も誤解も無く汎用文だけが出ていた
const task = (() => {
  const t = unitMap.get("receivables-and-payables/temporary-and-deposits")!.steps[3].task;
  if (t.type !== "post") throw new Error("postではない");
  return t;
})();

describe("立替金の仕訳で借方を貸付金にする", () => {
  it("誤解advance_for_others_is_loanと、貸付金との違いに触れる説明が付く", () => {
    const result = gradePost(task, {
      debit: [{ account: "loans_receivable", amount: 2000 }],
      credit: [{ account: "cash", amount: 2000 }],
    });
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("advance_for_others_is_loan");
    expect(result.feedback).toContain("貸付金");
    expect(result.feedback).toContain("立替金");
    expect(result.feedback).not.toContain("使っている科目を見直しましょう");
  });

  it("正解は正解のまま", () => {
    expect(gradePost(task, task.answer).correct).toBe(true);
  });
});
