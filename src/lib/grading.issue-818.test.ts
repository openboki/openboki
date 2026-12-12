import { describe, expect, it } from "vitest";
import { accountMap, misconceptionMap, unitMap } from "./content";
import { type TaskOf, gradePost } from "./grading";

// Issue #818: 「返品と運賃」で、ステップ3に運賃まで戻した「買掛金12,000 / 仕入12,000」、
// ステップ5に買いの返品の形をそのまま写した「買掛金 / 仕入」を記帳すると、既存の誤解で説明できるのに汎用文だけが出た
function post(index: number) {
  const t = unitMap.get("merchandise/returns-and-costs")!.steps[index].task;
  if (t.type !== "post") throw new Error("postではない");
  return t as TaskOf<"post">;
}

function entry(debit: string, credit: string, amount: number) {
  return { debit: [{ account: debit, amount }], credit: [{ account: credit, amount }] };
}

const purchaseReturn = post(2);
const salesReturn = post(4);

describe("傷んだ豆を返す(ステップ3)", () => {
  it("運賃まで含めた12,000は「返品は元の仕訳を丸ごと逆にする」になり、運賃は戻らないと説明する", () => {
    const result = gradePost(purchaseReturn, entry("accounts_payable", "purchases", 12000), accountMap);
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("return_reverses_whole_entry");
    expect(result.feedback).toContain("運賃");
    expect(result.feedback).toContain("10,000");
    expect(result.feedback).not.toContain("金額をもう一度確かめましょう");
  });

  it("従来の誤答パターンは変わらない", () => {
    expect(gradePost(purchaseReturn, { debit: [{ account: "accounts_payable", amount: 10000 }, { account: "cash", amount: 2000 }], credit: [{ account: "purchases", amount: 12000 }] }, accountMap).misconception).toBe("return_reverses_whole_entry");
    expect(gradePost(purchaseReturn, entry("purchases", "accounts_payable", 10000), accountMap).misconception).toBe("return_as_new_transaction");
    expect(gradePost(purchaseReturn, entry("accounts_payable", "cash", 10000), accountMap).misconception).toBe("credit_purchase_paid_in_cash");
    // 運賃と無関係な打ち間違いは、従来どおり金額の汎用文のまま
    expect(gradePost(purchaseReturn, entry("accounts_payable", "purchases", 1000), accountMap).misconception).toBeUndefined();
    expect(gradePost(purchaseReturn, entry("accounts_payable", "purchases", 10000), accountMap).correct).toBe(true);
  });
});

describe("返されてきた菓子(ステップ5)", () => {
  it("買いの返品の形「買掛金 / 仕入」は「仕入の返品と売上の返品の取り違え」になり、左は売上・右は売掛金と説明する", () => {
    const result = gradePost(salesReturn, entry("accounts_payable", "purchases", 5000), accountMap);
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("purchase_sales_return_confused");
    expect(result.feedback).toContain("売上");
    expect(result.feedback).toContain("売掛金");
    expect(result.feedback).not.toContain("まだ合っていません");
  });

  it("従来の誤答パターンは変わらない", () => {
    expect(gradePost(salesReturn, entry("purchases", "accounts_payable", 5000), accountMap).misconception).toBe("return_as_new_transaction");
    expect(gradePost(salesReturn, entry("purchases", "accounts_receivable", 5000), accountMap).misconception).toBe("return_as_new_transaction");
    expect(gradePost(salesReturn, entry("sales", "accounts_payable", 5000), accountMap).misconception).toBe("receivable_payable_confused");
    expect(gradePost(salesReturn, entry("accounts_receivable", "sales", 5000), accountMap).misconception).toBe("return_as_new_transaction");
    expect(gradePost(salesReturn, entry("sales", "accounts_receivable", 5000), accountMap).correct).toBe(true);
  });
});

describe("誤解の定義", () => {
  it.each(["return_reverses_whole_entry", "purchase_sales_return_confused"])("%sはmisconceptions.yamlにある", (id) => {
    expect(misconceptionMap.has(id)).toBe(true);
  });
});
