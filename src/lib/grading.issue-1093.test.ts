import { describe, expect, it } from "vitest";
import { accountMap, unitMap } from "./content";
import { gradePost } from "./grading";

// Issue #1093: 定額法で貸借を逆にしたうえで科目も取り違えると、どの誤答パターンにも当たらず
// 汎用文か「5つの要素の動きは合っています」だけが出て、誤解が付いていなかった(#1084と同じ形)
describe("定額法の複合誤答", () => {
  const unit = unitMap.get("depreciation/straight-line")!;
  const purchase = unit.steps[1].task;
  const machine = unit.steps[6].task;
  if (purchase.type !== "post" || machine.type !== "post") throw new Error("postではない");
  const one = (debit: string, credit: string, amount: number) => ({
    debit: [{ account: debit, amount }],
    credit: [{ account: credit, amount }],
  });

  it("ステップ2の貸借逆と科目違いの重なりに、取り違えた科目の誤解が付き、向きにも触れる", () => {
    const cases: [string, string, string, string][] = [
      ["cash", "equipment", "vehicle_is_equipment", "車両運搬具"],
      ["bank_deposit", "vehicle", "deposit_is_cash", "現金"],
      ["cash", "depreciation_expense", "no_cost_allocation", "車両運搬具"],
      ["cash", "supplies_expense", "expense_at_payment", "車両運搬具"],
    ];
    for (const [debit, credit, misconception, word] of cases) {
      const r = gradePost(purchase, one(debit, credit, 1200000), accountMap);
      expect(r.correct, `${debit} / ${credit}`).toBe(false);
      expect(r.misconception, `${debit} / ${credit}`).toBe(misconception);
      expect(r.feedback, `${debit} / ${credit}`).toContain("向き");
      expect(r.feedback, `${debit} / ${credit}`).toContain(word);
      expect(r.feedback, `${debit} / ${credit}`).not.toContain("5つの要素の動きは合っています");
    }
  });

  it("ステップ2の単独の誤りの判定は変わらない", () => {
    expect(gradePost(purchase, one("cash", "vehicle", 1200000), accountMap).misconception).toBe("outflow_on_debit");
    expect(gradePost(purchase, one("equipment", "cash", 1200000), accountMap).misconception).toBe("vehicle_is_equipment");
    expect(gradePost(purchase, one("vehicle", "bank_deposit", 1200000), accountMap).misconception).toBe("deposit_is_cash");
    expect(gradePost(purchase, one("depreciation_expense", "cash", 1200000), accountMap).misconception).toBe("no_cost_allocation");
    expect(gradePost(purchase, one("supplies_expense", "cash", 1200000), accountMap).misconception).toBe("expense_at_payment");
    expect(gradePost(purchase, one("vehicle", "cash", 1200000), accountMap).correct).toBe(true);
  });

  it("ステップ7の貸借逆と科目違いの重なりに、取り違えた科目の誤解が付き、向きにも触れる", () => {
    const cases: [string, string, string, string][] = [
      ["cash", "depreciation_expense", "depreciation_as_cash_outflow", "備品減価償却累計額"],
      ["accounts_payable_other", "depreciation_expense", "expense_as_liability", "備品減価償却累計額"],
      ["accumulated_depreciation_equipment", "supplies_expense", "depreciation_as_supplies_expense", "減価償却費"],
    ];
    for (const [debit, credit, misconception, word] of cases) {
      const r = gradePost(machine, one(debit, credit, 50000), accountMap);
      expect(r.correct, `${debit} / ${credit}`).toBe(false);
      expect(r.misconception, `${debit} / ${credit}`).toBe(misconception);
      expect(r.feedback, `${debit} / ${credit}`).toContain("向き");
      expect(r.feedback, `${debit} / ${credit}`).toContain(word);
      expect(r.feedback, `${debit} / ${credit}`).not.toContain("5つの要素の動きは合っています");
    }
  });

  it("ステップ7の単独の誤りと既存の複合の判定は変わらない", () => {
    expect(gradePost(machine, one("accumulated_depreciation_equipment", "depreciation_expense", 50000), accountMap).misconception).toBe("contra_increase_as_asset_increase");
    expect(gradePost(machine, one("accumulated_depreciation_vehicle", "depreciation_expense", 50000), accountMap).misconception).toBe("accumulated_depreciation_any_asset");
    expect(gradePost(machine, one("depreciation_expense", "cash", 50000), accountMap).misconception).toBe("depreciation_as_cash_outflow");
    expect(gradePost(machine, one("depreciation_expense", "accounts_payable_other", 50000), accountMap).misconception).toBe("expense_as_liability");
    expect(gradePost(machine, one("supplies_expense", "accumulated_depreciation_equipment", 50000), accountMap).misconception).toBe("depreciation_as_supplies_expense");
    expect(gradePost(machine, one("depreciation_expense", "accumulated_depreciation_equipment", 50000), accountMap).correct).toBe(true);
  });
});
