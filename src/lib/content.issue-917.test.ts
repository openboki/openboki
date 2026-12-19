import { describe, expect, it } from "vitest";
import { type TaskOf, gradePost } from "./grading";
import { accountMap, unitMap } from "./content";

// Issue #917(#918も含む): 最後の課題が本文の写しで解ける4科目の箱分けで、前受金を売上に振り替える仕訳を一度も書かなかった。
// ステップ8を「予約の品を渡した日」の記帳(前受金5,000・売掛金15,000 / 売上20,000)に置き換える
const unit = unitMap.get("receivables-and-payables/other-receivables-and-payables")!;
const step8 = unit.steps[7];
const task = step8.task as TaskOf<"post">;

function entry(debit: [string, number][], credit: [string, number][]) {
  return {
    debit: debit.map(([account, amount]) => ({ account, amount })),
    credit: credit.map(([account, amount]) => ({ account, amount })),
  };
}

describe("ステップ8は前受金を売上に振り替える記帳", () => {
  it("課題はpostで、前受金を借方に、売上を貸方に書く", () => {
    expect(task.type).toBe("post");
    expect(task.answer.debit).toContainEqual({ account: "advance_received", amount: 5000 });
    expect(task.answer.debit).toContainEqual({ account: "accounts_receivable", amount: 15000 });
    expect(task.answer.credit).toEqual([{ account: "sales", amount: 20000 }]);
  });
  it("本文が答えの箱や科目の左右を先に言わない", () => {
    expect(step8.narrative).not.toContain("未収入金はお金を、前払金は商品を受け取る権利");
    expect(step8.narrative).not.toContain("左に前受金");
    expect(step8.narrative).not.toContain("売掛金");
  });
  it("単元を解き終えても現金は272,000のまま(次の単元の開始残高と合う)", () => {
    const cashMoves = unit.steps.flatMap((s) => {
      const t = s.task;
      if (!t) return [];
      const e = t.type === "post" ? t.answer : t.type === "predict" ? t.entry : undefined;
      if (!e) return [];
      return [...e.debit.filter((l) => l.account === "cash").map((l) => l.amount), ...e.credit.filter((l) => l.account === "cash").map((l) => -l.amount)];
    });
    expect(277000 + cashMoves.reduce((a, b) => a + b, 0)).toBe(272000);
  });
});

describe("ステップ8の誤答に誤解の説明が付く", () => {
  const grade = (d: [string, number][], c: [string, number][]) => gradePost(task, entry(d, c), accountMap);

  it("正解は通る(行の順は問わない)", () => {
    expect(grade([["accounts_receivable", 15000], ["advance_received", 5000]], [["sales", 20000]]).correct).toBe(true);
  });
  it("前受金を消さずに売掛金を全額にする", () => {
    const r = grade([["accounts_receivable", 20000]], [["sales", 20000]]);
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("advance_received_not_cleared_on_delivery");
  });
  it("前受金を右に書いて増やす", () => {
    const r = grade([["accounts_receivable", 20000]], [["advance_received", 5000], ["sales", 15000]]);
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("advance_received_not_cleared_on_delivery");
  });
  it("前金を受け取った日に売上にしたことにして、残額だけを売上にする", () => {
    const r = grade([["accounts_receivable", 15000]], [["sales", 15000]]);
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("advance_received_is_revenue");
  });
  it("受け取った分だけを売上にする", () => {
    const r = grade([["advance_received", 5000]], [["sales", 5000]]);
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("revenue_only_when_cash");
  });
  it("商品の代金の残りを未収入金にする", () => {
    const r = grade([["advance_received", 5000], ["accounts_receivable_other", 15000]], [["sales", 20000]]);
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("trade_as_nontrade");
  });
  it("売掛金と買掛金を取り違える", () => {
    const r = grade([["advance_received", 5000], ["accounts_payable", 15000]], [["sales", 20000]]);
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("receivable_payable_confused");
  });
  it("前受金の代わりに前払金を消す", () => {
    const r = grade([["advance_payment", 5000], ["accounts_receivable", 15000]], [["sales", 20000]]);
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("advance_payment_received_confused");
  });
  it("注文の全額を前受金で消す", () => {
    const r = grade([["advance_received", 20000]], [["sales", 20000]]);
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("order_amount_as_deposit");
  });
  it("貸借逆", () => {
    const r = grade([["sales", 20000]], [["advance_received", 5000], ["accounts_receivable", 15000]]);
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("debit_means_increase");
  });
  it("残りを今日の現金で受け取ったことにするのは読み落としで、誤解は付けない", () => {
    const r = grade([["advance_received", 5000], ["cash", 15000]], [["sales", 20000]]);
    expect(r.correct).toBe(false);
    expect(r.misconception).toBeUndefined();
    expect(r.feedback).toContain("月末");
  });
});
