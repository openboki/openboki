import { describe, expect, it } from "vitest";
import { accountMap, unitMap } from "./content";
import { gradePost } from "./grading";

// Issue #1084: 貸借を逆にしたうえで科目も取り違えると、どの誤答パターンにも当たらず
// 汎用文か「5つの要素の動きは合っています」だけが出て、誤解が付いていなかった(#617と同じ形)
describe("掛けで売る、掛けで買うの複合誤答", () => {
  const unit = unitMap.get("merchandise/credit-transactions")!;
  const purchase = unit.steps[1].task;
  const collection = unit.steps[4].task;
  const payment = unit.steps[5].task;
  if (purchase.type !== "post" || collection.type !== "post" || payment.type !== "post") throw new Error("postではない");
  const one = (debit: string, credit: string, amount: number) => ({
    debit: [{ account: debit, amount }],
    credit: [{ account: credit, amount }],
  });

  it("ステップ2の貸借逆と科目違いの重なりに、取り違えた科目の誤解が付き、向きにも触れる", () => {
    const cases: [string, string, string][] = [
      ["loans_payable", "purchases", "payable_as_loan"],
      ["accounts_payable_other", "purchases", "trade_as_nontrade"],
      ["accounts_receivable", "purchases", "receivable_payable_confused"],
      ["accounts_payable", "merchandise_inventory", "purchase_is_asset"],
    ];
    for (const [debit, credit, misconception] of cases) {
      const r = gradePost(purchase, one(debit, credit, 40000), accountMap);
      expect(r.correct, `${debit} / ${credit}`).toBe(false);
      expect(r.misconception, `${debit} / ${credit}`).toBe(misconception);
      expect(r.feedback, `${debit} / ${credit}`).toContain("向き");
      expect(r.feedback, `${debit} / ${credit}`).toContain("買掛金");
      expect(r.feedback, `${debit} / ${credit}`).not.toContain("5つの要素の動きは合っています");
    }
  });

  it("ステップ2の単独の誤りの判定は変わらない", () => {
    expect(gradePost(purchase, one("accounts_payable", "purchases", 40000), accountMap).misconception).toBe("debit_means_increase");
    expect(gradePost(purchase, one("purchases", "loans_payable", 40000), accountMap).misconception).toBe("payable_as_loan");
    expect(gradePost(purchase, one("purchases", "accounts_payable_other", 40000), accountMap).misconception).toBe("trade_as_nontrade");
    expect(gradePost(purchase, one("purchases", "accounts_receivable", 40000), accountMap).misconception).toBe("receivable_payable_confused");
    expect(gradePost(purchase, one("merchandise_inventory", "accounts_payable", 40000), accountMap).misconception).toBe("purchase_is_asset");
    expect(gradePost(purchase, one("purchases", "accounts_payable", 40000), accountMap).correct).toBe(true);
  });

  it("ステップ5の売掛金 / 現金・売上 / 普通預金に誤解が付き、向きにも触れる", () => {
    const cash = gradePost(collection, one("accounts_receivable", "cash", 60000), accountMap);
    expect(cash.correct).toBe(false);
    expect(cash.misconception).toBe("deposit_is_cash");
    expect(cash.feedback).toContain("向き");
    expect(cash.feedback).toContain("普通預金");
    expect(cash.feedback).not.toContain("5つの要素の動きは合っています");

    const sale = gradePost(collection, one("sales", "bank_deposit", 60000), accountMap);
    expect(sale.correct).toBe(false);
    expect(sale.misconception).toBe("receivable_collection_is_sale");
    expect(sale.feedback).toContain("向き");
    expect(sale.feedback).toContain("売掛金");
  });

  it("ステップ5の単独の誤りの判定は変わらない", () => {
    expect(gradePost(collection, one("accounts_receivable", "bank_deposit", 60000), accountMap).misconception).toBe("outflow_on_debit");
    expect(gradePost(collection, one("cash", "accounts_receivable", 60000), accountMap).misconception).toBe("deposit_is_cash");
    expect(gradePost(collection, one("bank_deposit", "sales", 60000), accountMap).misconception).toBe("receivable_collection_is_sale");
    expect(gradePost(collection, one("bank_deposit", "accounts_receivable", 60000), accountMap).correct).toBe(true);
  });

  it("ステップ6の貸借逆と科目違いの重なりに誤解が付き、向きにも触れる", () => {
    const cases: [string, string, string, string][] = [
      ["cash", "loans_payable", "payable_as_loan", "買掛金"],
      ["bank_deposit", "accounts_payable", "deposit_is_cash", "現金"],
      ["cash", "purchases", "payable_payment_is_purchase", "買掛金"],
      ["cash", "accounts_receivable", "receivable_payable_confused", "買掛金"],
    ];
    for (const [debit, credit, misconception, word] of cases) {
      const r = gradePost(payment, one(debit, credit, 40000), accountMap);
      expect(r.correct, `${debit} / ${credit}`).toBe(false);
      expect(r.misconception, `${debit} / ${credit}`).toBe(misconception);
      expect(r.feedback, `${debit} / ${credit}`).toContain("向き");
      expect(r.feedback, `${debit} / ${credit}`).toContain(word);
      expect(r.feedback, `${debit} / ${credit}`).not.toContain("5つの要素の動きは合っています");
    }
  });

  it("ステップ6の現金 / 仕入と現金 / 売掛金は、左に書いた現金を右へ動かすよう言う", () => {
    for (const credit of ["purchases", "accounts_receivable"]) {
      const r = gradePost(payment, one("cash", credit, 40000), accountMap);
      expect(r.feedback, credit).toContain("減る現金は右");
    }
  });

  it("ステップ6の単独の誤りの判定は変わらない", () => {
    expect(gradePost(payment, one("cash", "accounts_payable", 40000), accountMap).misconception).toBe("debit_means_increase");
    expect(gradePost(payment, one("loans_payable", "cash", 40000), accountMap).misconception).toBe("payable_as_loan");
    expect(gradePost(payment, one("accounts_payable", "bank_deposit", 40000), accountMap).misconception).toBe("deposit_is_cash");
    expect(gradePost(payment, one("purchases", "cash", 40000), accountMap).misconception).toBe("payable_payment_is_purchase");
    expect(gradePost(payment, one("accounts_payable", "purchases", 40000), accountMap).misconception).toBe("payable_payment_is_purchase");
    expect(gradePost(payment, one("accounts_receivable", "cash", 40000), accountMap).misconception).toBe("receivable_payable_confused");
    expect(gradePost(payment, one("accounts_payable", "accounts_receivable", 40000), accountMap).misconception).toBeUndefined();
    expect(gradePost(payment, one("accounts_payable", "cash", 40000), accountMap).correct).toBe(true);
  });
});
