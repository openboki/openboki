import { describe, expect, it } from "vitest";
import { unitMap } from "./content";
import { gradePredict, type TaskOf } from "./grading";

// Issue #879: 掛けの納品で資産を「変わらない」と予想すると、逆向きの誤解「売掛金は現金」が付いていた
describe("掛けで売る、掛けで買う ステップ3の予想", () => {
  const unit = unitMap.get("merchandise/credit-transactions")!;
  const step = unit.steps.find((s) => s.task.type === "predict" && s.task.entry.debit.some((l) => l.account === "accounts_receivable"))!;
  const task = step.task as TaskOf<"predict">;

  it("資産を「変わらない」とした答えには「資産は現金だけ」が付く", () => {
    const result = gradePredict(task, { asset: "none", liability: "none", equity: "increase", revenue: "increase", expense: "none" });
    expect(result.correct).toBe(false);
    expect(result.misconceptions).toContain("cash_is_only_asset");
    expect(result.misconceptions).not.toContain("receivable_is_cash");
  });

  it("5つとも「変わらない」にしても「売掛金は現金」は付かない", () => {
    const result = gradePredict(task, { asset: "none", liability: "none", equity: "none", revenue: "none", expense: "none" });
    expect(result.correct).toBe(false);
    expect(result.misconceptions).toContain("cash_is_only_asset");
    expect(result.misconceptions).not.toContain("receivable_is_cash");
  });
});
