import { describe, expect, it } from "vitest";
import { unitMap } from "./content";
import { gradePost, type TaskOf } from "./grading";

// Issue #1067: 貸倒れを見積もるのステップ9は、本文と問題文が見積額3,000・多すぎる3,000・左右・戻入の科目を先に書き、
// 課題は予想だけだった。残高と見積額を比べて繰入か戻入かを学習者が決める記帳の課題に変え、方向を誤った記帳に誤解を付ける
const unit = unitMap.get("bad-debts/allowance-for-doubtful-accounts")!;
const step = unit.steps[8];
const task = step.task as TaskOf<"post">;

describe("貸倒れを見積もるのステップ9(残高と見積額を比べる)", () => {
  it("課題は記帳で、本文と問題文が多すぎる額と戻す方向を先に言わない", () => {
    expect(task.type).toBe("post");
    expect(task.answer.debit).toEqual([{ account: "allowance_for_doubtful_accounts", amount: 3000 }]);
    expect(task.answer.credit).toEqual([{ account: "reversal_of_allowance", amount: 3000 }]);
    expect(step.narrative).not.toContain("3,000円多すぎます");
    expect(step.narrative).not.toContain("2%は3,000円です");
    expect(step.narrative).not.toContain("減らすときは左です");
    expect(task.transaction).not.toContain("戻し入れた");
    expect(task.transaction).toContain("差額補充法で処理する");
  });
  it("戻入3,000の正答は差額補充法のまとめで締める", () => {
    const r = gradePost(task, {
      debit: [{ account: "allowance_for_doubtful_accounts", amount: 3000 }],
      credit: [{ account: "reversal_of_allowance", amount: 3000 }],
    });
    expect(r.correct).toBe(true);
    expect(r.feedback).toContain("足りなければ足し、多ければ戻す");
  });
  it("繰入3,000 / 貸倒引当金3,000は、残高が多くても繰入で積む誤解を返す", () => {
    const r = gradePost(task, {
      debit: [{ account: "provision_for_doubtful_accounts", amount: 3000 }],
      credit: [{ account: "allowance_for_doubtful_accounts", amount: 3000 }],
    });
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("allowance_replenished_when_excess");
    expect(r.feedback).toContain("残高のほうが多く");
  });
  it("貸倒引当金3,000 / 繰入3,000は、戻すときは費用を減らす誤解を返す", () => {
    const r = gradePost(task, {
      debit: [{ account: "allowance_for_doubtful_accounts", amount: 3000 }],
      credit: [{ account: "provision_for_doubtful_accounts", amount: 3000 }],
    });
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("allowance_reversal_reduces_expense");
    expect(r.feedback).toContain("貸倒引当金戻入という収益の科目で記録");
  });
  it("戻入3,000 / 貸倒引当金3,000の貸借逆は、評価勘定の向きの誤解を返す", () => {
    const r = gradePost(task, {
      debit: [{ account: "reversal_of_allowance", amount: 3000 }],
      credit: [{ account: "allowance_for_doubtful_accounts", amount: 3000 }],
    });
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("allowance_direction_confused");
  });
  it("残高6,000をすべて戻すのは誤解を付けずに差額だけ戻すよう促す", () => {
    const r = gradePost(task, {
      debit: [{ account: "allowance_for_doubtful_accounts", amount: 6000 }],
      credit: [{ account: "reversal_of_allowance", amount: 6000 }],
    });
    expect(r.correct).toBe(false);
    expect(r.misconception).toBeUndefined();
    expect(r.feedback).toContain("多すぎる分だけ");
  });
});
