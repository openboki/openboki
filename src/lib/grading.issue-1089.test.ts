import { describe, expect, it } from "vitest";
import { accountMap, unitMap } from "./content";
import { gradePost, type TaskOf } from "./grading";

// Issue #1089: 「返品と運賃」ステップ5で、売上の返品を「売上 / 仕入」「発送費 / 売掛金」と書くと、
// 既存の誤解で説明できるのに汎用文だけが出ていた
const GENERIC = /5つの要素の動きは合っています|まだ合っていません/;

function step5(): TaskOf<"post"> {
  const unit = unitMap.get("merchandise/returns-and-costs");
  if (!unit) throw new Error("単元が無い");
  const task = unit.steps[4].task;
  if (task.type !== "post") throw new Error("ステップ5はpostではない");
  if (task.answer.debit[0]?.account !== "sales") throw new Error("ステップ5は売上の返品ではない");
  return task;
}

describe("売上の返品の誤答(返品と運賃 ステップ5)", () => {
  it("右で仕入を減らすと、仕入の返品と売上の返品の取り違えとして売掛金を案内する", () => {
    const result = gradePost(
      step5(),
      { debit: [{ account: "sales", amount: 5000 }], credit: [{ account: "purchases", amount: 5000 }] },
      accountMap,
    );
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("purchase_sales_return_confused");
    expect(result.feedback).not.toMatch(GENERIC);
    expect(result.feedback).toContain("売掛金");
  });

  it("左に発送費を書くと、返品を新しい取引として記録する誤解として売上の取り消しを案内する", () => {
    const result = gradePost(
      step5(),
      { debit: [{ account: "shipping_expense", amount: 5000 }], credit: [{ account: "accounts_receivable", amount: 5000 }] },
      accountMap,
    );
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("return_as_new_transaction");
    expect(result.feedback).not.toMatch(GENERIC);
    expect(result.feedback).toContain("売上");
  });

  it("「仕入 / 売掛金」は従来どおり返品を新しい取引として記録する誤解が付く", () => {
    const result = gradePost(
      step5(),
      { debit: [{ account: "purchases", amount: 5000 }], credit: [{ account: "accounts_receivable", amount: 5000 }] },
      accountMap,
    );
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("return_as_new_transaction");
  });

  it("「雑損 / 仕入」は左右とも違うが、従来どおり返品を新しい取引として記録する誤解が付く", () => {
    const result = gradePost(
      step5(),
      { debit: [{ account: "miscellaneous_loss", amount: 5000 }], credit: [{ account: "purchases", amount: 5000 }] },
      accountMap,
    );
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("return_as_new_transaction");
    expect(result.feedback).not.toContain("左の売上は合っています");
  });

  it("「貸倒損失 / 仕入」は左右とも違うが、従来どおり貸倒れとの取り違えの誤解が付く", () => {
    const result = gradePost(
      step5(),
      { debit: [{ account: "bad_debt_loss", amount: 5000 }], credit: [{ account: "purchases", amount: 5000 }] },
      accountMap,
    );
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("return_as_bad_debt");
    expect(result.feedback).not.toContain("左の売上は合っています");
  });

  it("「買掛金 / 仕入」は従来どおり問屋に返した形として取り違えの誤解が付く", () => {
    const result = gradePost(
      step5(),
      { debit: [{ account: "accounts_payable", amount: 5000 }], credit: [{ account: "purchases", amount: 5000 }] },
      accountMap,
    );
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("purchase_sales_return_confused");
    expect(result.feedback).toContain("問屋");
  });
});
