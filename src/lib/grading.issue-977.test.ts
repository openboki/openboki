import { describe, expect, it } from "vitest";
import { type JournalEntry } from "./accounting";
import { accountMap, unitMap } from "./content";
import { type TaskOf, gradePost } from "./grading";
import { computeBalances } from "./ledger";

// Issue #977: 「5つの要素と仕訳」の記帳4ステップ(2・4・5・6)はどれも本文が両側の科目を名指しし、
// 要素の規則から左右を自分で決める記帳が無いままふりかえりで規則をまとめていた。
// ステップ9と10の間に、本文が科目名も左右も示さない記帳(借入金の一部を現金で返す)を足す
const unit = unitMap.get("bookkeeping-basics/five-elements")!;
const SIDE_WORDS = /左|右|借方|貸方/;

describe("ステップ10: 本文が科目と左右を示さない記帳", () => {
  const step = unit.steps[9];
  const task = step.task as TaskOf<"post">;

  it("単元は11ステップで、ステップ10がpost、最後がふりかえり", () => {
    expect(unit.steps).toHaveLength(11);
    expect(task.type).toBe("post");
    expect(unit.steps[10].title).toContain("ふりかえり");
  });

  it("本文と取引文に、正解の科目「借入金」と側の言葉が出ない", () => {
    expect(step.narrative).not.toContain("借入金");
    expect(step.narrative).not.toMatch(SIDE_WORDS);
    expect(task.transaction).not.toContain("借入金");
    expect(task.transaction).not.toMatch(SIDE_WORDS);
  });

  it("負債が左で減る仕訳が正解", () => {
    expect(task.answer).toEqual({ debit: [{ account: "loans_payable", amount: 100000 }], credit: [{ account: "cash", amount: 100000 }] });
    expect(gradePost(task, task.answer, accountMap).correct).toBe(true);
  });

  it("左右を逆にすると、借方は常に増加の誤解が付く", () => {
    const r = gradePost(task, { debit: task.answer.credit, credit: task.answer.debit }, accountMap);
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("debit_means_increase");
    expect(r.feedback).toContain("借方がいつも増える側なのではありません");
  });

  const wrong: [string, JournalEntry, string][] = [
    ["返済を支払利息にした", { debit: [{ account: "interest_expense", amount: 100000 }], credit: [{ account: "cash", amount: 100000 }] }, "repayment_is_expense"],
    ["返済を支払家賃にした", { debit: [{ account: "rent_expense", amount: 100000 }], credit: [{ account: "cash", amount: 100000 }] }, "repayment_is_expense"],
    ["資本金を減らした", { debit: [{ account: "capital_stock", amount: 100000 }], credit: [{ account: "cash", amount: 100000 }] }, "payment_reduces_capital"],
    ["普通預金から払った", { debit: [{ account: "loans_payable", amount: 100000 }], credit: [{ account: "bank_deposit", amount: 100000 }] }, "deposit_is_cash"],
  ];
  it.each(wrong)("%s誤答に誤解が付く", (_, entry, misconception) => {
    const r = gradePost(task, entry, accountMap);
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe(misconception);
  });

  it("unbalanced以外の誤答パターンに、misconceptionかno_misconceptionが付いている", () => {
    for (const p of task.wrong_patterns) {
      if ("unbalanced" in p.match && p.match.unbalanced) continue;
      expect(Boolean(p.misconception || p.no_misconception), JSON.stringify(p.match)).toBe(true);
    }
  });

  it("解き終えた帳簿は現金630,000・借入金200,000で、ふりかえりの図と合う", () => {
    const entries: JournalEntry[] = unit.steps.flatMap((s) => {
      const t = s.task;
      if (t.type === "post") return [t.answer];
      if (t.type === "predict") return [t.entry];
      return [];
    });
    const balances = computeBalances([], entries, accountMap);
    expect(balances.get("cash")).toBe(630000);
    expect(balances.get("loans_payable")).toBe(200000);
    expect(unit.steps[10].narrative).toContain("6つの取引");
    expect(unit.steps[10].narrative).toContain("amount: 630000");
    expect(unit.steps[10].narrative).toContain("amount: 200000");
  });
});
