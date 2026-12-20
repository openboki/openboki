import { describe, expect, it } from "vitest";
import { unitMap } from "./content";
import { gradePost } from "./grading";

// Issue #1026: 「預かったお金、仮のお金」の最後の課題が、本文で箱を言い終えた4科目の箱分けで、
// 学習者が判断する場面が無かった。立て替えた送料2,000円を本人から受け取る記帳(現金 / 立替金)に置き換え、
// 立替金を消す記帳が無い(#1056)も同時に満たす
const unit = unitMap.get("receivables-and-payables/temporary-and-deposits")!;

const task = (() => {
  const t = unit.steps[8].task;
  if (t.type !== "post") throw new Error("postではない");
  return t;
})();

describe("預かったお金、仮のお金 ステップ9: 立て替えた送料を受け取る記帳", () => {
  it("単元に箱分け(classify)の課題が無く、ステップ9の正解は現金 2,000 / 立替金 2,000", () => {
    expect(unit.steps.some((s) => s.task.type === "classify")).toBe(false);
    expect(task.answer).toEqual({
      debit: [{ account: "cash", amount: 2000 }],
      credit: [{ account: "advances_paid", amount: 2000 }],
    });
    expect(gradePost(task, task.answer).correct).toBe(true);
  });

  it("本文が左右と科目を先に書かない", () => {
    const narrative = unit.steps[8].narrative;
    expect(narrative).not.toMatch(/「払った側」は権利、「受け取った側」は義務/);
    expect(narrative).not.toMatch(/左に現金|右に立替金|借方に現金|貸方に立替金/);
  });

  const wrong = (debit: string, credit: string) =>
    gradePost(task, { debit: [{ account: debit, amount: 2000 }], credit: [{ account: credit, amount: 2000 }] });

  it("貸借を逆にすると、払った日と同じ向きだと説明する", () => {
    const result = wrong("advances_paid", "cash");
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("outflow_on_debit");
    expect(result.feedback).toContain("送料を払った日と同じ向き");
  });

  it.each([
    ["miscellaneous_gain", "receivable_collection_is_revenue"],
    ["sales", "receivable_collection_is_sale"],
    ["interest_income", "receivable_collection_is_revenue"],
    ["shipping_expense", "advance_for_others_is_expense"],
    ["communication_expense", "advance_for_others_is_expense"],
    ["loans_receivable", "advance_for_others_is_loan"],
    ["deposits_received", "advances_deposits_side_confused"],
    ["suspense_receipt", "advances_deposits_side_confused"],
    ["suspense_payment", "prepaid_asset_accounts_confused"],
    ["advance_payment", "prepaid_asset_accounts_confused"],
  ])("右を%sにすると誤解%sが付く", (credit, misconception) => {
    const result = wrong("cash", credit);
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe(misconception);
    expect(result.feedback).toContain("立替金");
  });

  it("右を未収入金にすると、誤解は付けず立替金との違いだけを説明する", () => {
    const result = wrong("cash", "accounts_receivable_other");
    expect(result.correct).toBe(false);
    expect(result.misconception).toBeUndefined();
    expect(result.feedback).toContain("未収入金");
    expect(result.feedback).toContain("立替金");
  });

  it("左を普通預金にすると現金との取り違えが付く", () => {
    expect(wrong("bank_deposit", "advances_paid").misconception).toBe("deposit_is_cash");
  });
});
