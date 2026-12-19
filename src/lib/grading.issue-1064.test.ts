import { describe, expect, it } from "vitest";
import { unitMap } from "./content";
import { gradePost, type TaskOf } from "./grading";

// Issue #1064: 返品と運賃で、お店が負担する運賃を立替金(相手負担の運賃を代わりに払ったときの科目)にすると、
// ステップ2(仕入の運賃)でもステップ4(発送の運賃)でも汎用文だけが出て、負担者の読み落としに触れなかった
const unit = unitMap.get("merchandise/returns-and-costs")!;
const posts = unit.steps.flatMap((s) => (s.task?.type === "post" ? [s.task as TaskOf<"post">] : []));
const purchaseTask = posts.find((t) => t.answer.debit[0].account === "purchases")!;
const salesTask = posts.find((t) => t.answer.debit.some((l) => l.account === "shipping_expense"))!;

describe("返品と運賃でお店が負担する運賃を立替金にする", () => {
  it("ステップ2の仕入50,000・立替金2,000 / 買掛金50,000・現金2,000は、負担者に触れた誤解を返す", () => {
    const r = gradePost(purchaseTask, {
      debit: [
        { account: "purchases", amount: 50000 },
        { account: "advances_paid", amount: 2000 },
      ],
      credit: [
        { account: "accounts_payable", amount: 50000 },
        { account: "cash", amount: 2000 },
      ],
    });
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("own_shipping_as_advance");
    expect(r.feedback).toContain("負担");
    expect(r.feedback).toContain("52,000");
  });
  it("ステップ4の売掛金30,000・立替金1,500 / 売上30,000・現金1,500も同じ誤解を返す", () => {
    const r = gradePost(salesTask, {
      debit: [
        { account: "accounts_receivable", amount: 30000 },
        { account: "advances_paid", amount: 1500 },
      ],
      credit: [
        { account: "sales", amount: 30000 },
        { account: "cash", amount: 1500 },
      ],
    });
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("own_shipping_as_advance");
    expect(r.feedback).toContain("負担");
    expect(r.feedback).toContain("発送費");
  });
  it("ステップ4の売掛金31,500 / 売上30,000・現金1,500は従来どおり代金に混ぜる誤解のまま", () => {
    const r = gradePost(salesTask, {
      debit: [{ account: "accounts_receivable", amount: 31500 }],
      credit: [
        { account: "sales", amount: 30000 },
        { account: "cash", amount: 1500 },
      ],
    });
    expect(r.misconception).toBe("shipping_mixed_into_sale");
  });
  it("ステップ2の仕入50,000 / 買掛金50,000・現金2,000の書き漏れは従来どおり誤解を付けない", () => {
    const r = gradePost(purchaseTask, {
      debit: [{ account: "purchases", amount: 50000 }],
      credit: [
        { account: "accounts_payable", amount: 50000 },
        { account: "cash", amount: 2000 },
      ],
    });
    expect(r.correct).toBe(false);
    expect(r.misconception).toBeUndefined();
  });
});
