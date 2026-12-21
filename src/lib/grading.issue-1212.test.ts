import { describe, expect, it } from "vitest";
import { unitMap } from "./content";
import { gradePost } from "./grading";

// Issue #1212: 「先に払った費用、まだ払っていない費用」の最後の課題が、直前の本文が箱を言い終えた6項目の箱分けで、
// 前払金・未払金との見分けを学習者が本文に無い場面で使わずに終わっていた。
// 本文にも前のステップにも無い「レジの代金を来月払う」記帳(備品 / 未払金)に置き換え、未払費用と答えたら取り違えの誤解を付ける
const unit = unitMap.get("closing-adjustments/prepaid-and-accrued-expenses")!;

const task = (() => {
  const t = unit.steps[7].task;
  if (t.type !== "post") throw new Error("postではない");
  return t;
})();

describe("先に払った費用、まだ払っていない費用 ステップ8: レジの代金を来月払う記帳", () => {
  it("単元に箱分け(classify)の課題が無く、ステップ8の正解は備品 60,000 / 未払金 60,000", () => {
    expect(unit.steps.some((s) => s.task.type === "classify")).toBe(false);
    expect(task.answer).toEqual({
      debit: [{ account: "equipment", amount: 60000 }],
      credit: [{ account: "accounts_payable_other", amount: 60000 }],
    });
    expect(gradePost(task, task.answer).correct).toBe(true);
  });

  it("本文が4科目の例を列挙せず、左右と科目も先に書かない", () => {
    const narrative = unit.steps[7].narrative;
    expect(narrative).not.toMatch(/保険・家賃・利息・給料のように/);
    expect(narrative).not.toMatch(/手付金|冷蔵庫/);
    expect(narrative).not.toMatch(/左に備品|右に未払金|借方に備品|貸方に未払金/);
  });

  const wrong = (debit: string, credit: string) =>
    gradePost(task, { debit: [{ account: debit, amount: 60000 }], credit: [{ account: credit, amount: 60000 }] });

  it("右を未払費用にすると、未払金との取り違えの誤解が付き、1回の買い物の代金だと説明する", () => {
    const result = wrong("equipment", "accrued_expense");
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("deferral_vs_advance_confused");
    expect(result.feedback).toContain("1回の買い物");
    expect(result.feedback).toContain("未払金");
  });

  it("貸借を逆にすると、備品は左・未払金は右で増えると説明する", () => {
    const result = wrong("accounts_payable_other", "equipment");
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("debit_means_increase");
  });

  it.each([
    ["accounts_payable", "nontrade_as_trade"],
    ["loans_payable", "payable_as_loan"],
    ["cash", "credit_purchase_as_cash_payment"],
    ["bank_deposit", "credit_purchase_as_cash_payment"],
    ["prepaid_expense", "prepaid_accrued_confused"],
  ])("右を%sにすると誤解%sが付く", (credit, misconception) => {
    const result = wrong("equipment", credit);
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe(misconception);
    expect(result.feedback).toContain("未払金");
  });

  it("左を消耗品費にすると、買った日に全額費用にする誤解が付く", () => {
    const result = wrong("supplies_expense", "accounts_payable_other");
    expect(result.misconception).toBe("no_cost_allocation");
    expect(result.feedback).toContain("備品");
  });

  it("左を仕入にすると、誤解は付けず売り物と店で使う物の違いだけを説明する", () => {
    const result = wrong("purchases", "accounts_payable_other");
    expect(result.correct).toBe(false);
    expect(result.misconception).toBeUndefined();
    expect(result.feedback).toContain("備品");
  });
});

describe("次の単元「期首に元へ戻す」の開始残高", () => {
  it("レジの備品60,000と未払金60,000を引き継ぐ", () => {
    const next = unitMap.get("closing-adjustments/reversing-entries")!;
    const opening = Object.fromEntries(next.scenario.opening.map((o) => [o.account, o.amount]));
    expect(opening.equipment).toBe(660000);
    expect(opening.accounts_payable_other).toBe(60000);
  });
});
