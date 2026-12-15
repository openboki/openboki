import { describe, expect, it } from "vitest";
import { unitMap } from "./content";
import { gradePost, type TaskOf } from "./grading";

// Issue #1010: 返品と運賃のステップ2で、買掛金50,000は正しく書き、運賃2,000だけを未払金にすると、
// 金額を見ない未払金のパターンが拾い、「後で払う代金50,000は買掛金です」と正しい行を直すよう言われた
const unit = unitMap.get("merchandise/returns-and-costs")!;
const task = unit.steps.find((s) => s.task?.type === "post" && s.task.answer.debit[0].account === "purchases" && s.task.answer.debit[0].amount === 52000)!.task as TaskOf<"post">;

describe("返品と運賃 ステップ2で運賃だけを未払金にする", () => {
  it("仕入52,000 / 買掛金50,000・未払金2,000は、誤解を付けずに運賃を現金で払ったことを案内する", () => {
    const r = gradePost(task, {
      debit: [{ account: "purchases", amount: 52000 }],
      credit: [
        { account: "accounts_payable", amount: 50000 },
        { account: "accounts_payable_other", amount: 2000 },
      ],
    });
    expect(r.correct).toBe(false);
    expect(r.misconception).toBeUndefined();
    expect(r.feedback).toContain("運賃");
    expect(r.feedback).toContain("現金");
    expect(r.feedback).not.toContain("後で払う代金50,000は買掛金です");
  });
  it("仕入52,000 / 未払金50,000・現金2,000は従来どおり商品の後払いを未払金にした誤解のまま", () => {
    const r = gradePost(task, {
      debit: [{ account: "purchases", amount: 52000 }],
      credit: [
        { account: "accounts_payable_other", amount: 50000 },
        { account: "cash", amount: 2000 },
      ],
    });
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("trade_as_nontrade");
  });
  it("仕入52,000 / 未払金52,000も同じ誤解のまま", () => {
    const r = gradePost(task, { debit: [{ account: "purchases", amount: 52000 }], credit: [{ account: "accounts_payable_other", amount: 52000 }] });
    expect(r.misconception).toBe("trade_as_nontrade");
  });
});
