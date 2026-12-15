import { describe, expect, it } from "vitest";
import { unitMap } from "./content";
import { gradePost } from "./grading";

// Issue #985: 精算で仮払金を忘れて旅費交通費20,000 / 現金20,000と書くと、貸方の現金より先に借方の旅費交通費20,000が当たり、
// 「精算では仮払金の全額が費用」が付いていた。この単元の中心の誤りは仮払金を消さずに現金をもう一度減らした点なので、
// 貸方の現金のパターンを先に照合する
const settleTask = () => {
  const t = unitMap
    .get("receivables-and-payables/temporary-and-deposits")!
    .steps.map((s) => s.task)
    .find((t) => t.type === "post" && t.transaction.startsWith("出張から戻り"));
  if (t?.type !== "post") throw new Error("精算するのpostが見つからない");
  return t;
};

describe("預かったお金、仮のお金 ステップ6", () => {
  it("旅費交通費20,000 / 現金20,000は、精算で現金を減らす誤解と説明する", () => {
    const result = gradePost(settleTask(), { debit: [{ account: "travel_expense", amount: 20000 }], credit: [{ account: "cash", amount: 20000 }] });
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("settlement_credits_cash");
    expect(result.feedback).toContain("仮払金");
  });

  it("旅費交通費18,000・現金2,000 / 現金20,000も、精算で現金を減らす誤解のまま", () => {
    const result = gradePost(settleTask(), {
      debit: [
        { account: "travel_expense", amount: 18000 },
        { account: "cash", amount: 2000 },
      ],
      credit: [{ account: "cash", amount: 20000 }],
    });
    expect(result.misconception).toBe("settlement_credits_cash");
  });

  it("旅費交通費20,000 / 仮払金20,000は、これまでどおり全額を費用にする誤解を返す", () => {
    const result = gradePost(settleTask(), { debit: [{ account: "travel_expense", amount: 20000 }], credit: [{ account: "suspense_payment", amount: 20000 }] });
    expect(result.misconception).toBe("settlement_full_amount_is_expense");
  });

  it("貸借が逆の仮払金20,000 / 旅費交通費18,000・現金2,000は、貸方に現金があっても貸借逆の誤解を返す", () => {
    const result = gradePost(settleTask(), {
      debit: [{ account: "suspense_payment", amount: 20000 }],
      credit: [
        { account: "travel_expense", amount: 18000 },
        { account: "cash", amount: 2000 },
      ],
    });
    expect(result.misconception).toBe("outflow_on_debit");
  });

  it("仮払金20,000 / 現金20,000は、貸方に現金があっても仮払金を消していない誤解を返す", () => {
    const result = gradePost(settleTask(), { debit: [{ account: "suspense_payment", amount: 20000 }], credit: [{ account: "cash", amount: 20000 }] });
    expect(result.misconception).toBe("temporary_account_not_cleared");
  });
});
