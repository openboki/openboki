import { describe, expect, it } from "vitest";
import { unitMap } from "./content";
import { gradePost } from "./grading";

// Issue #785: 「返品と運賃」の掛けの仕入・売上とその返品で、買掛金・売掛金の代わりに未払金・未収入金を書くと、
// 既存の誤解trade_as_nontradeがあるのに汎用文だけが出ていた
const postTask = (index: number) => {
  const task = unitMap.get("merchandise/returns-and-costs")!.steps[index].task;
  if (task.type !== "post") throw new Error("postではない");
  return task;
};

describe("返品と運賃で未払金・未収入金を書く", () => {
  const cases = [
    {
      name: "ステップ2: 掛け仕入の右を未払金にする",
      task: postTask(1),
      entry: {
        debit: [{ account: "purchases", amount: 52000 }],
        credit: [
          { account: "accounts_payable_other", amount: 50000 },
          { account: "cash", amount: 2000 },
        ],
      },
      names: ["買掛金"],
    },
    {
      name: "ステップ3: 仕入の返品の左を未払金にする",
      task: postTask(2),
      entry: {
        debit: [{ account: "accounts_payable_other", amount: 10000 }],
        credit: [{ account: "purchases", amount: 10000 }],
      },
      names: ["買掛金", "取り消"],
    },
    {
      name: "ステップ4: 掛け売上の左を未収入金にする",
      task: postTask(3),
      entry: {
        debit: [
          { account: "accounts_receivable_other", amount: 30000 },
          { account: "shipping_expense", amount: 1500 },
        ],
        credit: [
          { account: "sales", amount: 30000 },
          { account: "cash", amount: 1500 },
        ],
      },
      names: ["売掛金"],
    },
    {
      name: "ステップ5: 売上の返品の右を未収入金にする",
      task: postTask(4),
      entry: {
        debit: [{ account: "sales", amount: 5000 }],
        credit: [{ account: "accounts_receivable_other", amount: 5000 }],
      },
      names: ["売掛金", "取り消"],
    },
  ];

  it.each(cases)("$name とtrade_as_nontradeが付く", ({ task, entry, names }) => {
    const result = gradePost(task, entry);
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("trade_as_nontrade");
    for (const name of names) expect(result.feedback).toContain(name);
  });

  it.each(cases)("$name の正解は正解のまま", ({ task }) => {
    expect(gradePost(task, task.answer).correct).toBe(true);
  });
});
