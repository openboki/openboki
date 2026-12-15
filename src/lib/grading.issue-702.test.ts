import { describe, expect, it } from "vitest";
import { unitMap } from "./content";
import { gradePost } from "./grading";

// Issue #702: 誤りの行が2本あると、1行ずつなら付く誤解がどちらのパターンにも説明されず、汎用文に落ちていた
const task = (() => {
  const t = unitMap.get("receivables-and-payables/other-receivables-and-payables")!.steps[4].task;
  if (t.type !== "post") throw new Error("postではない");
  return t;
})();
const debit = [{ account: "purchases", amount: 40000 }];

describe("商品が届く(商品以外の後払いと手付金 ステップ5)", () => {
  it("前受金 + 未払金は、先に名指しされる前払金と前受金の取り違えになる", () => {
    const result = gradePost(task, { debit, credit: [{ account: "advance_received", amount: 10000 }, { account: "accounts_payable_other", amount: 30000 }] });
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("advance_payment_received_confused");
  });

  it("現金 + 未払金は、誤解の付かない現金のパターンではなく未払金の誤解になる", () => {
    const result = gradePost(task, { debit, credit: [{ account: "cash", amount: 10000 }, { account: "accounts_payable_other", amount: 30000 }] });
    expect(result.misconception).toBe("trade_as_nontrade");
  });

  it("1行だけの誤りは従来どおり", () => {
    expect(gradePost(task, { debit, credit: [{ account: "advance_received", amount: 10000 }, { account: "accounts_payable", amount: 30000 }] }).misconception).toBe("advance_payment_received_confused");
    expect(gradePost(task, { debit, credit: [{ account: "advance_payment", amount: 10000 }, { account: "accounts_payable_other", amount: 30000 }] }).misconception).toBe("trade_as_nontrade");
    const cash = gradePost(task, { debit, credit: [{ account: "advance_payment", amount: 10000 }, { account: "cash", amount: 30000 }] });
    expect(cash.misconception).toBeUndefined();
    expect(cash.feedback).toContain("現金を払っていません");
  });

  it("どのパターンも名指ししない科目が混ざると、誤解は付けない", () => {
    // 借入金はIssue #987でパターンに名指しされたので、どのパターンにも無い普通預金で確かめる
    const result = gradePost(task, { debit, credit: [{ account: "bank_deposit", amount: 10000 }, { account: "accounts_payable_other", amount: 30000 }] });
    expect(result.misconception).toBeUndefined();
  });
});
