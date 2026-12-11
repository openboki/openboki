import { describe, expect, it } from "vitest";
import { misconceptionMap, unitMap } from "./content";
import { type TaskOf, gradeCalc } from "./grading";

// Issue #673: 今月の仕入の純額に売上の返品5,000を使った47000・37000を答えると、汎用文だけが出た
function task() {
  const t = unitMap.get("merchandise/returns-and-costs")!.steps[5].task;
  if (t.type !== "calc") throw new Error("calcではない");
  return t as TaskOf<"calc">;
}

describe.each([
  { name: "52,000 − 5,000", value: 47000 },
  { name: "52,000 − 10,000 − 5,000", value: 37000 },
])("$nameの$valueを答える", ({ value }) => {
  it("誤解「仕入の返品と売上の返品の取り違え」と、売上の返品は仕入に関係しない説明を返す", () => {
    const result = gradeCalc(task(), value);
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("purchase_sales_return_confused");
    expect(result.feedback).toContain("売上の返品");
    expect(result.feedback).toContain("10,000");
    expect(result.feedback).not.toContain("まだ合っていません");
  });
});

describe("変えない誤答パターン", () => {
  it.each([
    { value: 50000, misconception: "incidental_cost_separate" },
    { value: 52000, misconception: "return_as_new_transaction" },
    { value: 62000, misconception: "return_as_new_transaction" },
  ])("$valueは$misconceptionのまま", ({ value, misconception }) => {
    expect(gradeCalc(task(), value).misconception).toBe(misconception);
  });

  it("正答42000は正解のまま", () => {
    expect(gradeCalc(task(), 42000).correct).toBe(true);
  });
});

describe("誤解の定義", () => {
  it("新しい誤解は、減らすのは元の取引と同じ科目で、仕入から引くのは仕入の返品だけだと書く", () => {
    const mis = misconceptionMap.get("purchase_sales_return_confused")!;
    expect(mis).toBeDefined();
    expect(mis.correct).toContain("元の取引と同じ科目");
    expect(mis.correct).toContain("仕入の返品だけ");
    expect(mis.remediation).toBe("merchandise/returns-and-costs");
  });
});
