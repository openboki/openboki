import { describe, expect, it } from "vitest";
import { unitMap } from "./content";
import { gradePost, gradePredict } from "./grading";

// Issue #245: 入口の3単元で、自然な誤答に誤答パターンが無く、誤解IDの無い汎用文だけが出ていた
const GENERIC = "結果の表で何が動くはずか";

const postTask = (unit: string, step: number) => {
  const task = unitMap.get(unit)!.steps[step].task;
  if (task.type !== "post") throw new Error("postではない");
  return task;
};

describe("誤答に当てた説明と誤解IDを返す", () => {
  it.each([
    ["bookkeeping-basics/five-elements", 3, "bank_deposit", "loans_payable", 300000, "deposit_is_cash", "現金で受け取って"],
    ["bookkeeping-basics/five-elements", 5, "capital_stock", "cash", 50000, "payment_reduces_capital", "費用"],
    ["bookkeeping-basics/five-elements", 5, "rent_expense", "loans_payable", 50000, "expense_as_liability", "減ったのは現金"],
    ["merchandise/three-account-method", 1, "purchases", "bank_deposit", 30000, "deposit_is_cash", "現金で支払って"],
    ["cash-and-deposits/cash-over-and-short", 4, "communication_expense", "cash_over_and_short", 1000, "unknown_shortage_as_known_expense", "原因が分かった"],
    ["cash-and-deposits/cash-over-and-short", 4, "miscellaneous_loss", "bank_deposit", 1000, "shortage_transfer_moves_money", "帳簿の中"],
  ])("%sステップ%i: %s / %s", (unit, step, debit, credit, amount, misconception, phrase) => {
    const result = gradePost(postTask(unit, step), { debit: [{ account: debit, amount }], credit: [{ account: credit, amount }] });
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe(misconception);
    expect(result.feedback).toContain(phrase);
    expect(result.feedback).not.toContain(GENERIC);
  });

  // 三分法の売上は#980で記帳から予想に変わったので、代金を元手や借入金と見る取り違えは予想の誤答で判定する
  it.each([
    [{ liability: "increase" }, "返す必要のない"],
    [{ revenue: "none" }, "元手"],
  ] as const)("merchandise/three-account-methodステップ4の予想: %o", (picked, phrase) => {
    const task = unitMap.get("merchandise/three-account-method")!.steps[3].task;
    if (task.type !== "predict") throw new Error("predictではない");
    const result = gradePredict(task, { ...task.answer, ...picked });
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("sale_proceeds_as_capital_or_loan");
    expect(result.feedback).toContain(phrase);
  });
});

describe("足したパターンが既存の判定を奪わない", () => {
  it("貸借が逆の家賃は、左右の説明のまま", () => {
    const result = gradePost(postTask("bookkeeping-basics/five-elements", 5), {
      debit: [{ account: "cash", amount: 50000 }],
      credit: [{ account: "rent_expense", amount: 50000 }],
    });
    expect(result.feedback).toContain("左右を入れ替えて");
  });

  it("左が備品で右が普通預金の仕入は、備品の説明のまま", () => {
    const result = gradePost(postTask("merchandise/three-account-method", 1), {
      debit: [{ account: "equipment", amount: 30000 }],
      credit: [{ account: "bank_deposit", amount: 30000 }],
    });
    expect(result.misconception).toBe("purchase_is_asset");
  });
});
