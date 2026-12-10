import { describe, expect, it } from "vitest";
import { misconceptionMap, unitMap } from "./content";
import { type TaskOf, gradePost } from "./grading";

// Issue #672: 返品の逆仕訳に運賃の行まで入れて元の仕訳を丸ごと逆にすると、ステップ3は当たらない誤解
// 「掛けで買っても現金が減る」、ステップ5は汎用文だけが出て、運賃は戻らないことに触れなかった
function task(step: number) {
  const t = unitMap.get("merchandise/returns-and-costs")!.steps[step - 1].task;
  if (t.type !== "post") throw new Error("postではない");
  return t as TaskOf<"post">;
}

const line = (account: string, amount: number) => ({ account, amount });

describe.each([
  {
    name: "ステップ3: 仕入の返品で現金2,000の行まで逆にする",
    step: 3,
    entry: { debit: [line("accounts_payable", 10000), line("cash", 2000)], credit: [line("purchases", 12000)] },
    words: ["運賃", "戻ってきません", "買掛金10,000"],
  },
  {
    name: "ステップ5: 売上の返品で発送費と現金1,500の行まで逆にする",
    step: 5,
    entry: { debit: [line("sales", 5000), line("cash", 1500)], credit: [line("accounts_receivable", 5000), line("shipping_expense", 1500)] },
    words: ["運賃", "戻ってきません", "売上5,000"],
  },
])("$name", ({ step, entry, words }) => {
  it("誤解「返品は元の仕訳を丸ごと逆にする」と運賃に触れる説明を返す", () => {
    const result = gradePost(task(step), entry);
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("return_reverses_whole_entry");
    for (const word of words) expect(result.feedback).toContain(word);
  });
});

describe("変えない誤答パターン(ステップ3)", () => {
  it.each([
    { name: "左に現金", debit: "cash", credit: "purchases", misconception: "credit_purchase_paid_in_cash" },
    { name: "左に買掛金、右に現金", debit: "accounts_payable", credit: "cash", misconception: "credit_purchase_paid_in_cash" },
    { name: "左右逆", debit: "purchases", credit: "accounts_payable", misconception: "return_as_new_transaction" },
  ])("$nameは$misconceptionのまま", ({ debit, credit, misconception }) => {
    const entry = { debit: [line(debit, 10000)], credit: [line(credit, 10000)] };
    expect(gradePost(task(3), entry).misconception).toBe(misconception);
  });
});

describe("誤解の定義", () => {
  it("新しい誤解は運賃が戻らないことと、取り消すのは代金の分だけだと書く", () => {
    const mis = misconceptionMap.get("return_reverses_whole_entry")!;
    expect(mis.correct).toContain("運賃");
    expect(mis.correct).toContain("代金の分だけ");
  });

  it("「返品を新しい取引として記録」の見方は、用語「逆仕訳」と同じく取り消す分だけを逆にすると書く", () => {
    const mis = misconceptionMap.get("return_as_new_transaction")!;
    expect(mis.correct).toContain("取り消す分だけ");
  });
});
