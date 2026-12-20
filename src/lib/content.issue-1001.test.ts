import { describe, expect, it } from "vitest";
import { type TaskOf, gradePost } from "./grading";
import { accountMap, unitMap } from "./content";

// Issue #1001: 掛けで売る、掛けで買うの最後の課題(ステップ7)が、本文と成功文で箱を言い終えた5科目の箱分けで、
// 掛けの日と入金の日の書き分けを確かめずに終わっていた。相手と金額を変えた掛け売上とその入金の記帳に置き換える
const unit = unitMap.get("merchandise/credit-transactions")!;
const step = unit.steps[6];
const task = () => step.task as TaskOf<"post">;

type Line = [string, number];
function entry(debit: Line[], credit: Line[]) {
  return { debit: debit.map(([account, amount]) => ({ account, amount })), credit: credit.map(([account, amount]) => ({ account, amount })) };
}
const grade = (debit: Line[], credit: Line[]) => gradePost(task(), entry(debit, credit), accountMap);

describe("掛けで売る、掛けで買う ステップ7", () => {
  it("最後の課題は箱分けではなく、新しい掛け売上とその入金の記帳で、ステップ数は変わらない", () => {
    expect(unit.steps).toHaveLength(8);
    expect(step.task.type).toBe("post");
    expect(unit.steps.some((s) => s.task.type === "classify")).toBe(false);
    expect(step.narrative).not.toContain("5つの箱");
    expect(step.narrative).not.toContain("権利か、払う義務か");
  });

  it("本文と取引文が、納品の日の仕訳の左右と科目を先に書かない", () => {
    for (const text of [step.narrative, task().transaction]) {
      expect(text).not.toMatch(/左に売掛金|売掛金.{0,6}左|右に売上|売上.{0,6}右/);
      expect(text).not.toContain("売掛金");
    }
  });

  it("納品の日の2行と月末の2行を書くと正解", () => {
    const r = grade(
      [["accounts_receivable", 30000], ["bank_deposit", 30000]],
      [["sales", 30000], ["accounts_receivable", 30000]],
    );
    expect(r.correct).toBe(true);
    expect(r.feedback).toContain("納品の日の1回だけ");
  });

  it("入金の日にも売上を書くと、回収のときにもう一度売上の誤解が付く", () => {
    const twoLines = grade(
      [["accounts_receivable", 30000], ["bank_deposit", 30000]],
      [["sales", 30000], ["sales", 30000]],
    );
    expect(twoLines.correct).toBe(false);
    expect(twoLines.misconception).toBe("receivable_collection_is_sale");
    const merged = grade(
      [["accounts_receivable", 30000], ["bank_deposit", 30000]],
      [["sales", 60000]],
    );
    expect(merged.misconception).toBe("receivable_collection_is_sale");
  });

  it("納品の日を書かず、入金を売上にすると、回収のときにもう一度売上の誤解が付く", () => {
    const r = grade([["bank_deposit", 30000]], [["sales", 30000]]);
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("receivable_collection_is_sale");
    expect(r.feedback).toContain("納品の日");
  });

  it("納品の日だけ、月末だけの書き漏れは、どの行が合っているかを伝えて誤解は付けない", () => {
    const deliveryOnly = grade([["accounts_receivable", 30000]], [["sales", 30000]]);
    expect(deliveryOnly.correct).toBe(false);
    expect(deliveryOnly.misconception).toBeUndefined();
    expect(deliveryOnly.feedback).toContain("納品の日の2行は合っています");
    const monthEndOnly = grade([["bank_deposit", 30000]], [["accounts_receivable", 30000]]);
    expect(monthEndOnly.misconception).toBeUndefined();
    expect(monthEndOnly.feedback).toContain("月末の2行は合っています");
  });

  it("4行の科目が合っていて金額だけ違うと、科目のパターンに落ちず金額の指摘になる", () => {
    const r = grade(
      [["accounts_receivable", 20000], ["bank_deposit", 30000]],
      [["sales", 30000], ["accounts_receivable", 20000]],
    );
    expect(r.correct).toBe(false);
    expect(r.misconception).toBeUndefined();
    expect(r.feedback).toContain("金額");
  });

  it.each([
    ["受け取る権利を買掛金にする", [["accounts_payable", 30000], ["bank_deposit", 30000]], [["sales", 30000], ["accounts_payable", 30000]], "receivable_payable_confused"],
    ["受け取る権利を未収入金にする", [["accounts_receivable_other", 30000], ["bank_deposit", 30000]], [["sales", 30000], ["accounts_receivable_other", 30000]], "trade_as_nontrade"],
    ["振り込みを現金にする", [["accounts_receivable", 30000], ["cash", 30000]], [["sales", 30000], ["accounts_receivable", 30000]], "deposit_is_cash"],
    ["振り込みを当座預金にする", [["accounts_receivable", 30000], ["checking_account", 30000]], [["sales", 30000], ["accounts_receivable", 30000]], "deposit_kinds_confused"],
    ["渡した豆を繰越商品から減らす", [["accounts_receivable", 30000], ["bank_deposit", 30000]], [["merchandise_inventory", 30000], ["accounts_receivable", 30000]], "purchase_is_asset"],
  ] as [string, Line[], Line[], string][])("%s", (_label, debit, credit, misconception) => {
    const r = grade(debit, credit);
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe(misconception);
  });

  it("左右を全部入れ替えると、借方は常に増加の誤解が付く", () => {
    const r = grade(
      [["sales", 30000], ["accounts_receivable", 30000]],
      [["accounts_receivable", 30000], ["bank_deposit", 30000]],
    );
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("debit_means_increase");
  });

  it("誤答パターンは誤解IDか理由付きのno_misconceptionを持つ(unbalancedを除く)", () => {
    for (const p of task().wrong_patterns) {
      if (p.match.unbalanced) continue;
      expect(Boolean(p.misconception) || Boolean(p.no_misconception), JSON.stringify(p.match)).toBe(true);
    }
  });
});
