import { describe, expect, it } from "vitest";
import { type TaskOf, gradeCalc } from "./grading";
import { unitMap } from "./content";

// Issue #721: 「ページを読む」で1行を落とした65・78と、ステップ2で買いを足して受け取りを引かない123に、
// ステップ2・4で定義済みの誤解が付かず汎用文だけが出ていた
const unit = unitMap.get("birth-of-double-entry/memorandum-and-personal-accounts")!;

function calcTask(step: number) {
  const t = unit.steps[step].task;
  if (t.type !== "calc") throw new Error("calcではない");
  return t as TaskOf<"calc">;
}

// #991でステップ5は18日の時点の残り(35)を問うので、同じ取り違えの51(18日の買いを左に足す)と30(22日の払いを引く)で見る
describe("ページを読む(ステップ5)", () => {
  it("18日の買いを左に足した51に、後払いの買いは貸しから引くという誤解が付く", () => {
    const r = gradeCalc(calcTask(4), 51);
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("credit_purchase_as_claim");
    expect(r.feedback).toContain("3月18日");
  });

  it("22日の払いを引いた30に、相手に払った分も貸しから引くという誤解が付く", () => {
    const r = gradeCalc(calcTask(4), 30);
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("payment_to_counterparty_reduces_claim");
    expect(r.feedback).toContain("3月22日");
    expect(r.feedback).toContain("左");
  });
});

describe("ジョヴァンニにいくら貸している?(ステップ2)", () => {
  it("買いを足して受け取りを引かない123に誤解が付き、feedbackが両方の取り違えに触れる", () => {
    const r = gradeCalc(calcTask(1), 123);
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("claim_ignores_receipts");
    expect(r.feedback).toContain("受け取った42");
    expect(r.feedback).toContain("18日");
    expect(r.feedback).toContain("22日");
  });
});
