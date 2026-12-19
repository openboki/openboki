import { describe, expect, it } from "vitest";
import { unitMap } from "./content";
import { type TaskOf, gradeCalc } from "./grading";

// Issue #1047: 売上90,000から仕入50,000と支払家賃50,000の両方を引いた-10000(符号を落とした10000も)に汎用文だけが出た
function task() {
  const t = unitMap.get("merchandise/three-account-method")!.steps[4].task;
  if (t.type !== "calc") throw new Error("calcではない");
  return t as TaskOf<"calc">;
}

describe.each([-10000, 10000])("支払家賃まで引いた%iを答える", (value) => {
  it("家賃は売り物の仕入ではないと説明し、誤解IDは付けない", () => {
    const result = gradeCalc(task(), value);
    expect(result.correct).toBe(false);
    expect(result.misconception).toBeUndefined();
    expect(result.feedback).toContain("支払家賃");
    expect(result.feedback).toContain("売り物の仕入ではなく");
    expect(result.feedback).not.toContain("まだ合っていません");
  });
});

describe("変えない誤答パターンと正答", () => {
  it("90000は仕入は資産の誤解のまま", () => {
    expect(gradeCalc(task(), 90000).misconception).toBe("purchase_is_asset");
  });

  it.each([60000, 70000, 120000, 50000])("%iは専用の説明のまま", (value) => {
    const result = gradeCalc(task(), value);
    expect(result.correct).toBe(false);
    expect(result.feedback).not.toContain("まだ合っていません");
  });

  it("正答40000は正解のまま", () => {
    expect(gradeCalc(task(), 40000).correct).toBe(true);
  });
});
