import { describe, expect, it } from "vitest";
import { unitMap } from "./content";
import { gradePredict } from "./grading";

// Issue #832: 未収入金の回収(固定資産の売却 ステップ7)で負債「減る」と予想すると、
// wrong_patternsに負債の行が無く、汎用文だけが出て誤解「未収入金と未払金の取り違え」が付かなかった
describe("固定資産の売却 ステップ7の予想", () => {
  const unit = unitMap.get("depreciation/sale-of-fixed-assets")!;
  const task = unit.steps[6].task;
  if (task.type !== "predict") throw new Error("predictではない");

  it("負債が減ると予想すると、未収入金と未払金の取り違えが付く", () => {
    const r = gradePredict(task, { asset: "none", liability: "decrease", equity: "none", revenue: "none", expense: "none" });
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("nontrade_receivable_payable_confused");
    expect(r.feedback).toContain("未収入金");
    expect(r.feedback).toContain("負債");
  });

  it("5つとも変わらないは正解のまま", () => {
    expect(gradePredict(task, { asset: "none", liability: "none", equity: "none", revenue: "none", expense: "none" }).correct).toBe(true);
  });
});
