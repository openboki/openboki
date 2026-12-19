import { describe, expect, it } from "vitest";
import { accountMap, unitMap } from "./content";
import { gradePost } from "./grading";

// Issue #911: 貸したお金、借りたお金の最後の課題(ステップ8)が、本文で要素を言い終えた4科目の箱分けで、
// 元本と利息の区別も利息の計算も使わなかった。元本と利息をまとめて払う取引の記帳に置き換える
const unit = unitMap.get("receivables-and-payables/loans")!;
const task = unit.steps[7].task;
if (task.type !== "post") throw new Error("ステップ8がpostではない");

const line = (account: string, amount: number) => ({ account, amount });
const grade = (debit: [string, number][], credit: [string, number][]) =>
  gradePost(task, { debit: debit.map(([a, n]) => line(a, n)), credit: credit.map(([a, n]) => line(a, n)) }, accountMap);

describe("貸したお金、借りたお金 ステップ8の元本と利息の記帳", () => {
  it("最後の課題は箱分けではなく、元本と利息が1行ずつ動く記帳で、本文は箱の答えを言わない", () => {
    expect(task.answer.debit.map((l) => l.account).sort()).toEqual(["interest_expense", "loans_payable"]);
    expect(unit.steps[7].narrative).not.toContain("権利と義務");
    expect(unit.steps[7].narrative).not.toContain("1,000");
  });

  it("利息の額は本文にも取引文にも無く、残った元本200,000 × 2% × 3/12で求める", () => {
    const interest = task.answer.debit.find((l) => l.account === "interest_expense")!.amount;
    expect(interest).toBe(200000 * 0.02 * (3 / 12));
    expect(task.transaction).not.toContain("1,000");
    expect(grade([["loans_payable", 100000], ["interest_expense", interest]], [["bank_deposit", 100000 + interest]]).correct).toBe(true);
    expect(grade([["loans_payable", 100000], ["interest_expense", interest]], [["bank_deposit", 100000], ["bank_deposit", interest]]).correct).toBe(true);
  });

  it.each([
    ["利息まで借入金で減らす", [["loans_payable", 101000]], [["bank_deposit", 101000]], "interest_reduces_principal"],
    ["全部を費用にする", [["interest_expense", 101000]], [["bank_deposit", 101000]], "repayment_is_expense"],
    ["返した元本にも利息を付ける", [["loans_payable", 100000], ["interest_expense", 1500]], [["bank_deposit", 101500]], "interest_on_original_principal"],
    ["1年分のまま", [["loans_payable", 100000], ["interest_expense", 4000]], [["bank_deposit", 104000]], "interest_full_year_for_months"],
    ["月数をそのまま掛ける", [["loans_payable", 100000], ["interest_expense", 12000]], [["bank_deposit", 112000]], "interest_months_not_divided"],
    ["受取利息と取り違える", [["loans_payable", 100000], ["interest_income", 1000]], [["bank_deposit", 101000]], "interest_income_expense_confused"],
    ["借入金と貸付金を取り違える", [["loans_receivable", 100000], ["interest_expense", 1000]], [["bank_deposit", 101000]], "lender_borrower_confused"],
    ["普通預金を現金にする", [["loans_payable", 100000], ["interest_expense", 1000]], [["cash", 101000]], "deposit_is_cash"],
    ["貸借が逆", [["bank_deposit", 101000]], [["loans_payable", 100000], ["interest_expense", 1000]], "outflow_on_debit"],
  ] as [string, [string, number][], [string, number][], string][])("%s誤答に誤解が付く", (_, debit, credit, misconception) => {
    const result = grade(debit, credit);
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe(misconception);
  });

  it("前に払った半年分の3,000をそのまま書くと、誤解を付けずに元本と期間が変わったことを指す", () => {
    const result = grade([["loans_payable", 100000], ["interest_expense", 3000]], [["bank_deposit", 103000]]);
    expect(result.correct).toBe(false);
    expect(result.misconception).toBeUndefined();
    expect(result.feedback).toContain("200,000");
    expect(result.feedback).toContain("3か月");
  });

  it("元本だけ、利息だけの書き漏れは、誤解を付けずに足りない行を指す", () => {
    const principalOnly = grade([["loans_payable", 100000]], [["bank_deposit", 100000]]);
    expect(principalOnly.misconception).toBeUndefined();
    expect(principalOnly.feedback).toContain("利息");
    const interestOnly = grade([["interest_expense", 1000]], [["bank_deposit", 1000]]);
    expect(interestOnly.misconception).toBeUndefined();
    expect(interestOnly.feedback).toContain("借入金");
  });
});
