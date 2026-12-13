import { describe, expect, it } from "vitest";
import { unitMap } from "./content";
import { gradePost } from "./grading";

// Issue #902: 立て替え・仮払い・精算で動いた現金を普通預金と書くと、5要素の動きが合っているので汎用文だけが出ていた。
// ステップ2では逆向きの取り違え(普通預金を現金と書く)に誤解「現金と普通預金の取り違え」が付くので、3ステップも同じ誤解で説明する
const postTask = (prefix: string) => {
  const t = unitMap
    .get("receivables-and-payables/temporary-and-deposits")!
    .steps.map((s) => s.task)
    .find((t) => t.type === "post" && t.transaction.startsWith(prefix));
  if (t?.type !== "post") throw new Error(`${prefix}のpostが見つからない`);
  return t;
};

describe("預かったお金、仮のお金", () => {
  it("ステップ4: 立替金2,000 / 普通預金2,000は、現金と普通預金の取り違えと説明する", () => {
    const task = postTask("スタッフの私物の送料");
    const result = gradePost(task, { debit: [{ account: "advances_paid", amount: 2000 }], credit: [{ account: "bank_deposit", amount: 2000 }] });
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("deposit_is_cash");
    expect(result.feedback).toContain("現金");
  });

  it("ステップ5: 仮払金20,000 / 普通預金20,000は、現金と普通預金の取り違えと説明する", () => {
    const task = postTask("店主の出張にあたり");
    const result = gradePost(task, { debit: [{ account: "suspense_payment", amount: 20000 }], credit: [{ account: "bank_deposit", amount: 20000 }] });
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("deposit_is_cash");
    expect(result.feedback).toContain("現金");
  });

  it("ステップ6: 旅費交通費18,000・普通預金2,000 / 仮払金20,000は、現金と普通預金の取り違えと説明する", () => {
    const task = postTask("出張から戻り");
    const result = gradePost(task, {
      debit: [
        { account: "travel_expense", amount: 18000 },
        { account: "bank_deposit", amount: 2000 },
      ],
      credit: [{ account: "suspense_payment", amount: 20000 }],
    });
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("deposit_is_cash");
    expect(result.feedback).toContain("現金");
  });

  it("ステップ6: 旅費交通費20,000 / 仮払金20,000は、これまでどおり全額を費用にする誤解を返す", () => {
    const task = postTask("出張から戻り");
    const result = gradePost(task, { debit: [{ account: "travel_expense", amount: 20000 }], credit: [{ account: "suspense_payment", amount: 20000 }] });
    expect(result.misconception).toBe("settlement_full_amount_is_expense");
  });
});
