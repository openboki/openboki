import { describe, expect, it } from "vitest";
import { unitMap } from "./content";
import { gradePredict } from "./grading";

// Issue #691: 「掛けで売る、掛けで買う」ステップ3(納品のpredict)で、貸方に書く収益を「減る」と読んだ予想に
// 「借方は常に増加」の誤解が付かず、汎用文だけが出ていた
describe("掛けの納品の予想で収益を「減る」にする", () => {
  const task = unitMap.get("merchandise/credit-transactions")!.steps[2].task;
  if (task.type !== "predict") throw new Error("predictではない");

  it("純資産と収益をどちらも「減る」にすると、借方は常に増加の誤解が1件だけ付く", () => {
    const r = gradePredict(task, { asset: "increase", liability: "none", equity: "decrease", revenue: "decrease", expense: "none" });
    expect(r.correct).toBe(false);
    expect(r.misconceptions).toEqual(["debit_means_increase"]);
    expect(r.feedback).toContain("収益は右で増えます");
    // 同じ説明が2回並ばない
    expect(r.feedback.split("\n")).toHaveLength(1);
  });

  it("収益だけ「減る」にしても、借方は常に増加の誤解が付く", () => {
    const r = gradePredict(task, { asset: "increase", liability: "none", equity: "increase", revenue: "decrease", expense: "none" });
    expect(r.correct).toBe(false);
    expect(r.misconceptions).toEqual(["debit_means_increase"]);
  });

  it("対照: 収益「変わらない」は従来どおり、お金を受け取るまで売上ではない", () => {
    const r = gradePredict(task, { asset: "increase", liability: "none", equity: "increase", revenue: "none", expense: "none" });
    expect(r.misconceptions).toEqual(["revenue_only_when_cash"]);
  });
});
