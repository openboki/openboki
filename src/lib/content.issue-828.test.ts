import { describe, expect, it } from "vitest";
import { type TaskOf, gradeClassify, gradePost, gradePredict } from "./grading";
import { accountMap, misconceptionMap, unitMap } from "./content";

// Issue #828: 「金庫のお金が合わない」で、純資産「増える」の予想、右を通信費にした振り替え、雑損を収益の箱に入れた誤答に
// 誤解も向きの説明も付かず汎用文だけが出ていた
const unit = unitMap.get("cash-and-deposits/cash-over-and-short")!;

function task<T extends "post" | "predict" | "classify">(step: number, type: T) {
  const t = unit.steps[step].task;
  if (t.type !== type) throw new Error(`${type}ではない`);
  return t as TaskOf<T>;
}

describe("金庫のお金が合わない の想定できる誤答に説明が付く(Issue #828)", () => {
  it("ステップ3: 費用が増えるのに純資産を「増える」と予想すると、向きの説明と誤解が付く", () => {
    const r = gradePredict(task(2, "predict"), { asset: "decrease", liability: "none", equity: "increase", revenue: "none", expense: "increase" });
    expect(r.correct).toBe(false);
    expect(r.feedback).toContain("減ります");
    expect(r.misconception).toBe("expense_added_to_profit");
    expect(misconceptionMap.has(r.misconception!)).toBe(true);
  });

  it("ステップ5: 右を通信費にすると、消すのは現金過不足だと言う説明と誤解が付く", () => {
    const r = gradePost(task(4, "post"), {
      debit: [{ account: "miscellaneous_loss", amount: 1000 }],
      credit: [{ account: "communication_expense", amount: 1000 }],
    });
    expect(r.correct).toBe(false);
    expect(r.feedback).toContain("現金過不足");
    expect(r.misconception).toBe("unknown_shortage_as_known_expense");
  });

  it("ステップ7: 雑損を収益の箱に入れると、誤解「足りない分を雑益にする」が付く", () => {
    const r = gradeClassify(
      task(6, "classify"),
      { cash: "asset", bank_deposit: "asset", communication_expense: "expense", miscellaneous_loss: "revenue" },
      accountMap,
    );
    expect(r.correct).toBe(false);
    expect(r.wrong.map((w) => w.misconception)).toEqual(["shortage_is_gain"]);
    expect(r.misconception).toBe("shortage_is_gain");
  });
});
