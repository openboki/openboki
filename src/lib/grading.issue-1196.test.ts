import { describe, expect, it } from "vitest";
import { type TaskOf, gradeDebug, gradePost } from "./grading";
import { unitMap } from "./content";

// Issue #1196: 航海の儲けと複式の発見で、後払いの売りの右を商品の口と現金に分けると、
// 貸方に現金がある誤答(cash_fills_missing_side)が、学習者が現金に書いていない60・50を固定で言っていた
const unit = unitMap.get("birth-of-double-entry/venture-profit-and-double-entry")!;

describe("ステップ4: 2つのページに書く", () => {
  const task = unit.steps[3].task as TaskOf<"post">;

  it("右を胡椒30と現金30に分けると、現金の額を言わずに現金が動いていないことを説明する", () => {
    const r = gradePost(
      task,
      {
        debit: [{ account: "giovanni", amount: 60 }],
        credit: [
          { account: "pepper_voyage", amount: 30 },
          { account: "cash", amount: 30 },
        ],
      },
      undefined,
      "history",
    );
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("cash_fills_missing_side");
    expect(r.feedback).not.toContain("現金のページから60が");
    expect(r.feedback).toContain("現金は動いていません");
  });
});

describe("ステップ6: 写し忘れを見つける", () => {
  const task = unit.steps[5].task as TaskOf<"debug">;

  it("右をワイン25と現金25に分けると、現金の額を言わずに現金が動いていないことを説明する", () => {
    const r = gradeDebug(
      task,
      {
        index: 2,
        entry: {
          debit: [{ account: "giovanni", amount: 50 }],
          credit: [
            { account: "wine_voyage", amount: 25 },
            { account: "cash", amount: 25 },
          ],
        },
      },
      undefined,
      "history",
    );
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("cash_fills_missing_side");
    expect(r.feedback).not.toContain("現金のページから50が");
    expect(r.feedback).toContain("現金は動いていません");
  });
});
