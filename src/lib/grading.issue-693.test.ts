import { describe, expect, it } from "vitest";
import { misconceptionMap, unitMap } from "./content";
import { type TaskOf, gradePost } from "./grading";

// Issue #693: 掛け仕入(ステップ2)で右を普通預金にすると、右を現金にしたときの
// 「掛けで買っても現金が減る」が付かず、汎用文だけが出ていた
function task() {
  const t = unitMap.get("merchandise/credit-transactions")!.steps[1].task;
  if (t.type !== "post") throw new Error("postではない");
  return t as TaskOf<"post">;
}

function entry(debit: string, credit: string) {
  return { debit: [{ account: debit, amount: 40000 }], credit: [{ account: credit, amount: 40000 }] };
}

describe.each([
  { name: "右に普通預金", credit: "bank_deposit", word: "口座" },
  { name: "右に現金", credit: "cash", word: "現金は減りません" },
])("ステップ2: $name", ({ credit, word }) => {
  it("誤解credit_purchase_paid_in_cashと払い先に合わせた説明を返す", () => {
    const result = gradePost(task(), entry("purchases", credit));
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("credit_purchase_paid_in_cash");
    expect(result.feedback).toContain(word);
  });
});

describe("誤解「掛けで買っても現金が減る」の説明", () => {
  it("現金だけでなく預金で払ったと考えた場合にも当てはまる", () => {
    const mis = misconceptionMap.get("credit_purchase_paid_in_cash")!;
    expect(mis.description).toContain("預金");
    expect(mis.correct).toContain("預金");
  });
});
