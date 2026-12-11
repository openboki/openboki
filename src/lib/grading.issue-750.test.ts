import { describe, expect, it } from "vitest";
import { unitMap } from "./content";
import { gradePost } from "./grading";

// Issue #750: 小口現金の前渡し・報告で貸方を当座預金ではなく普通預金にすると、誤解が付かず汎用文だけが出ていた
const GENERIC = "使っている科目を見直しましょう";

describe("小口現金の貸方を普通預金にする", () => {
  const unit = unitMap.get("cash-and-deposits/petty-cash")!;
  const handOver = unit.steps[1].task;
  const report = unit.steps[3].task;
  if (handOver.type !== "post" || report.type !== "post") throw new Error("postではない");

  const reportDebit = [
    { account: "communication_expense", amount: 4000 },
    { account: "supplies_expense", amount: 6500 },
    { account: "travel_expense", amount: 2000 },
  ];

  it("ステップ2の貸方普通預金はdeposit_kinds_confusedで、小切手は当座預金から落ちると言う", () => {
    const result = gradePost(handOver, {
      debit: [{ account: "petty_cash", amount: 30000 }],
      credit: [{ account: "bank_deposit", amount: 30000 }],
    });
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("deposit_kinds_confused");
    expect(result.feedback).toContain("当座預金");
    expect(result.feedback).not.toContain(GENERIC);
  });

  it("ステップ4の貸方普通預金は当座預金の行と同じpetty_report_as_replenishment", () => {
    const result = gradePost(report, { debit: reportDebit, credit: [{ account: "bank_deposit", amount: 12500 }] });
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("petty_report_as_replenishment");
    expect(result.feedback).toContain("小口現金");
    expect(result.feedback).not.toContain(GENERIC);
  });

  it("従来の取り違え(貸方現金、貸方当座預金)は変わらない", () => {
    expect(gradePost(handOver, { debit: [{ account: "petty_cash", amount: 30000 }], credit: [{ account: "cash", amount: 30000 }] }).misconception).toBe("check_is_cash");
    expect(gradePost(report, { debit: reportDebit, credit: [{ account: "checking_account", amount: 12500 }] }).misconception).toBe("petty_report_as_replenishment");
    expect(gradePost(report, { debit: reportDebit, credit: [{ account: "cash", amount: 12500 }] }).misconception).toBe("petty_cash_is_cash");
  });
});
