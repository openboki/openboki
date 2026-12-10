import { describe, expect, it } from "vitest";
import { misconceptionMap, unitMap } from "./content";
import { type TaskOf, gradePost } from "./grading";

// Issue #678: 手付金を払うステップで前払金 / 現金を予約額の40,000で書くと、
// 予約額と手付金の取り違えに触れず「金額をもう一度確かめましょう」だけが出ていた
const unit = unitMap.get("receivables-and-payables/other-receivables-and-payables")!;
const task = unit.steps.find((s) => s.task?.type === "post" && s.task.answer.debit[0].account === "advance_payment")!.task as TaskOf<"post">;
const line = (account: string, amount: number) => ({ account, amount });

describe("商品以外の後払いと手付金 ステップ4の前払金 / 現金40,000", () => {
  it("予約額と手付金の取り違えを説明し、誤解IDを返す", () => {
    const result = gradePost(task, { debit: [line("advance_payment", 40000)], credit: [line("cash", 40000)] });
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("order_amount_as_deposit");
    expect(result.feedback).toContain("40,000");
    expect(result.feedback).toContain("10,000");
    expect(result.feedback).not.toContain("金額をもう一度確かめましょう");
  });

  it("貸借がそろっていない40,000 / 10,000は従来どおり貸借不一致の案内", () => {
    const result = gradePost(task, { debit: [line("advance_payment", 40000)], credit: [line("cash", 10000)] });
    expect(result.misconception).toBeUndefined();
    expect(result.feedback).toContain("そろっていません");
  });

  it("40,000でも科目が仕入なら「手付金を払ったら仕入」のまま", () => {
    const result = gradePost(task, { debit: [line("purchases", 40000)], credit: [line("cash", 40000)] });
    expect(result.misconception).toBe("advance_is_expense");
  });

  it("誤解の定義は手付金が予約額の一部だと書く", () => {
    const mis = misconceptionMap.get("order_amount_as_deposit")!;
    expect(mis.concepts).toContain("advance_payment_receipt");
    expect(mis.correct).toContain("手付金");
  });
});
