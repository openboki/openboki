import { describe, expect, it } from "vitest";
import { unitMap } from "./content";
import { gradePost } from "./grading";

// Issue #1033: 取引文の「前渡しした」から前払金(別名 前渡金)を選ぶと、誤解の説明が無く汎用文だけが出ていた
describe("小口現金を前払金と取り違える", () => {
  const unit = unitMap.get("cash-and-deposits/petty-cash")!;
  const handOver = unit.steps[1].task;
  const report = unit.steps[3].task;
  if (handOver.type !== "post" || report.type !== "post") throw new Error("postではない");

  it("ステップ2の借方前払金はpetty_cash_as_advance_paymentで、小口現金との違いを言う", () => {
    const result = gradePost(handOver, {
      debit: [{ account: "advance_payment", amount: 30000 }],
      credit: [{ account: "checking_account", amount: 30000 }],
    });
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("petty_cash_as_advance_payment");
    expect(result.feedback).toContain("小口現金");
    expect(result.feedback).toContain("手付金");
    expect(result.feedback).not.toContain("使っている科目を見直しましょう");
  });

  it("ステップ4の貸方前払金はpetty_cash_as_advance_paymentで、ステップ2で増やした小口現金を減らすと言う", () => {
    const result = gradePost(report, {
      debit: [
        { account: "communication_expense", amount: 4000 },
        { account: "supplies_expense", amount: 6500 },
        { account: "travel_expense", amount: 2000 },
      ],
      credit: [{ account: "advance_payment", amount: 12500 }],
    });
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("petty_cash_as_advance_payment");
    expect(result.feedback).toContain("ステップ2");
  });

  it("仮払金の取り違えは変わらずpetty_cash_as_suspense", () => {
    expect(
      gradePost(handOver, {
        debit: [{ account: "suspense_payment", amount: 30000 }],
        credit: [{ account: "checking_account", amount: 30000 }],
      }).misconception,
    ).toBe("petty_cash_as_suspense");
  });
});
