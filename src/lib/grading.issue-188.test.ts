import { describe, expect, it } from "vitest";
import { unitMap } from "./content";
import { gradePredict } from "./grading";

// Issue #188: 商品の予想で資産の動きを取り違えても、誤解の判定が無く汎用文だけが出ていた
// (仕入の予想は#980で売上の予想に変わったので、売ったときに「資産は変わらない」とする予想で見る)
const GENERIC = "予想と実際の動きが違いました";

const task = () => {
  const t = unitMap.get("merchandise/three-account-method")!.steps[3].task;
  if (t.type !== "predict") throw new Error("predictではない");
  return t;
};

describe("三分法 ステップ4: 資産が変わらないという予想", () => {
  it("資産だけ外すと、資産の思い違いの説明と誤解が付く", () => {
    const result = gradePredict(task(), { ...task().answer, asset: "none" });
    expect(result.correct).toBe(false);
    expect(result.misconceptions).toEqual(["purchase_is_asset"]);
    expect(result.feedback).not.toContain(GENERIC);
    expect(result.feedback).toContain("資産は増えます");
  });

  it("純資産も「変わらない」にしても、資産の誤りに触れる", () => {
    const result = gradePredict(task(), { asset: "none", liability: "none", equity: "none", revenue: "increase", expense: "none" });
    expect(result.correct).toBe(false);
    expect(result.misconceptions).toEqual(["purchase_is_asset"]);
    expect(result.feedback).toContain("資産は増えます");
    expect(result.feedback).toContain("純資産も増えます");
  });
});
