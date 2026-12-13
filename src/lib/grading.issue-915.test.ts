import { describe, expect, it } from "vitest";
import { unitMap } from "./content";
import { gradePost, type TaskOf } from "./grading";

// Issue #915: 現金過不足の記帳で数えた残高297,000・帳簿の300,000を書く、雑損へ通信費の2,000を移すと、
// 誤解が付かず「金額をもう一度確かめましょう」だけが出た(金庫のお金が合わない ステップ2・5)
const unit = unitMap.get("cash-and-deposits/cash-over-and-short")!;
const postTask = (debitAccount: string) => unit.steps.find((s) => s.task?.type === "post" && s.task.answer.debit[0].account === debitAccount)!.task as TaskOf<"post">;

describe("現金過不足 ステップ2の残高を書く取り違え", () => {
  const task = postTask("cash_over_and_short");

  it.each([297000, 300000])("現金過不足 / 現金 %iに差額3,000を書く案内と誤解IDを返す", (amount) => {
    const r = gradePost(task, { debit: [{ account: "cash_over_and_short", amount }], credit: [{ account: "cash", amount }] });
    expect(r.correct).toBe(false);
    expect(r.feedback).toContain("3,000");
    expect(r.feedback).not.toContain("金額をもう一度確かめましょう");
    expect(r.misconception).toBe("balance_instead_of_difference");
  });
  it("貸借がそろっていなければ従来どおり貸借不一致の案内", () => {
    const r = gradePost(task, { debit: [{ account: "cash_over_and_short", amount: 297000 }], credit: [{ account: "cash", amount: 300000 }] });
    expect(r.feedback).toContain("そろっていません");
  });
  it("貸借逆の297,000は向きの案内のまま", () => {
    const r = gradePost(task, { debit: [{ account: "cash", amount: 297000 }], credit: [{ account: "cash_over_and_short", amount: 297000 }] });
    expect(r.misconception).toBe("outflow_on_debit");
  });
});

describe("現金過不足 ステップ5の雑損2,000", () => {
  const task = postTask("miscellaneous_loss");

  it("通信費へ移した分だと言う案内と誤解IDを返す", () => {
    const r = gradePost(task, { debit: [{ account: "miscellaneous_loss", amount: 2000 }], credit: [{ account: "cash_over_and_short", amount: 2000 }] });
    expect(r.correct).toBe(false);
    expect(r.feedback).toContain("通信費");
    expect(r.feedback).toContain("1,000");
    expect(r.feedback).not.toContain("金額をもう一度確かめましょう");
    expect(r.misconception).toBe("forget_transferred_portion");
  });
  it("3,000の総額は従来どおりの案内", () => {
    const r = gradePost(task, { debit: [{ account: "miscellaneous_loss", amount: 3000 }], credit: [{ account: "cash_over_and_short", amount: 3000 }] });
    expect(r.feedback).toContain("総額");
    expect(r.misconception).toBe("forget_transferred_portion");
  });
});
