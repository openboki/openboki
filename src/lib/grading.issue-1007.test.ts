import { describe, expect, it } from "vitest";
import { accountMap, unitMap } from "./content";
import { gradePost } from "./grading";

// Issue #1007: 「細かい支払いを任せる」は報告と補給を同時にする仕訳(費用 / 当座預金)をステップ6で見せるだけで、
// 学習者が書く課題が無かった。ステップ8の4科目の仕分けを、その場で補給する取引の記帳に置き換える
const simultaneousTask = () => {
  const unit = unitMap.get("cash-and-deposits/petty-cash")!;
  const step = unit.steps[7];
  if (step.task.type !== "post") throw new Error("ステップ8がpostではない");
  return step.task;
};

const expenses = [
  { account: "communication_expense", amount: 3000 },
  { account: "supplies_expense", amount: 4500 },
  { account: "travel_expense", amount: 2500 },
];

describe("細かい支払いを任せる ステップ8: 報告と補給を同時にする仕訳を自分で書く", () => {
  it("単元は9ステップのままで、仕分けの課題は無い", () => {
    const unit = unitMap.get("cash-and-deposits/petty-cash")!;
    expect(unit.steps).toHaveLength(9);
    expect(unit.steps.some((s) => s.task.type === "classify")).toBe(false);
  });

  it("費用3行 / 当座預金10,000で正解", () => {
    expect(gradePost(simultaneousTask(), { debit: expenses, credit: [{ account: "checking_account", amount: 10000 }] }, accountMap).correct).toBe(true);
  });

  it("相手を小口現金にすると、同時の補給でも小口現金を減らす誤解が付く", () => {
    const r = gradePost(simultaneousTask(), { debit: expenses, credit: [{ account: "petty_cash", amount: 10000 }] }, accountMap);
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("petty_replenishment_as_report");
    expect(r.feedback).toContain("小口現金は30,000のまま");
  });

  it("補給だけ書いて費用を落とすと、その誤解が付く", () => {
    const r = gradePost(simultaneousTask(), { debit: [{ account: "petty_cash", amount: 10000 }], credit: [{ account: "checking_account", amount: 10000 }] }, accountMap);
    expect(r.misconception).toBe("replenishment_without_expenses");
  });

  it("分けた2本をそのまま並べた形は、考え方が合っているので誤解を付けずにまとめ方だけ伝える", () => {
    const r = gradePost(
      simultaneousTask(),
      {
        debit: [...expenses, { account: "petty_cash", amount: 10000 }],
        credit: [
          { account: "petty_cash", amount: 10000 },
          { account: "checking_account", amount: 10000 },
        ],
      },
      accountMap,
    );
    expect(r.correct).toBe(false);
    expect(r.misconception).toBeUndefined();
    expect(r.feedback).toContain("考え方は合っています");
  });

  it("普通預金・現金・貸借逆にはステップ2と同じ誤解が付く", () => {
    expect(gradePost(simultaneousTask(), { debit: expenses, credit: [{ account: "bank_deposit", amount: 10000 }] }, accountMap).misconception).toBe("deposit_kinds_confused");
    expect(gradePost(simultaneousTask(), { debit: expenses, credit: [{ account: "cash", amount: 10000 }] }, accountMap).misconception).toBe("check_is_cash");
    expect(gradePost(simultaneousTask(), { debit: [{ account: "checking_account", amount: 10000 }], credit: expenses }, accountMap).misconception).toBe("outflow_on_debit");
  });
});
