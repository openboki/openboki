import { describe, expect, it } from "vitest";
import { type TaskOf, gradeCalc } from "./grading";
import { misconceptionMap, unitMap } from "./content";

// Issue #1013: 絹の口のもうけに、ページの左100と右130を足した230と答えると、誤解が付かず汎用文だけが出た
function calcTask(unitId: string, step: number) {
  const t = unitMap.get(unitId)!.steps[step].task;
  if (t.type !== "calc") throw new Error("calcではない");
  return t as TaskOf<"calc">;
}

describe("ヴェネツィア式とパチョーリ ステップ5: 絹の口のもうけ", () => {
  it("左右を足した230に、かかった額と売った額を足す誤解が付く", () => {
    const r = gradeCalc(calcTask("birth-of-double-entry/venetian-method-and-pacioli", 4), 230);
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("venture_adds_both_sides");
    // 誤答の説明に正解の30は書かない(Issue #1197)
    expect(r.feedback).toContain("右の売れた額から左のかかった額を引いて");
  });
  it("正解の30は変わらない", () => {
    expect(gradeCalc(calcTask("birth-of-double-entry/venetian-method-and-pacioli", 4), 30).correct).toBe(true);
  });
});

describe("航海の儲けと複式の発見 ステップ2: 航海1口のページ", () => {
  it("左右を足した330にも同じ誤解が付く", () => {
    const r = gradeCalc(calcTask("birth-of-double-entry/venture-profit-and-double-entry", 1), 330);
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("venture_adds_both_sides");
  });
});

it("誤解は口別計算の概念に結び、口のページを学ぶ単元へ戻す", () => {
  const m = misconceptionMap.get("venture_adds_both_sides")!;
  expect(m.name).toBe("かかった額と売った額を足す");
  expect(m.concepts).toContain("venture_accounting");
  expect(m.remediation).toBe("birth-of-double-entry/venture-profit-and-double-entry");
});
