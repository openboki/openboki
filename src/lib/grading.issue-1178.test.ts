import { describe, expect, it } from "vitest";
import { misconceptionMap, unitMap } from "./content";
import { type TaskOf, gradeCalc } from "./grading";

// Issue #1178: 「5つの要素と仕訳」ステップ9で、資産の合計1,330,000から50,000を引いた1,280,000を答えると、
// 説明文は資産の合計と現金の取り違えを言うのに、向きが逆の誤解「資産は現金だけ」(備品を資産とみなさない)が付いていた
const unit = unitMap.get("bookkeeping-basics/five-elements")!;

function calc(step: number) {
  const t = unit.steps[step].task;
  if (t.type !== "calc") throw new Error("calcではない");
  return t as TaskOf<"calc">;
}

describe("ステップ9: 資産の合計から引いた1,280,000の誤答", () => {
  const r = gradeCalc(calc(8), 1280000);

  it("資産の合計を現金の残高と取り違える誤解が付き、「資産は現金だけ」は付かない", () => {
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("total_assets_as_cash");
    expect(r.feedback).toContain("資産の合計で、現金の残高ではありません");
  });

  it("付く誤解の説明と見方が、説明文と同じ向き(合計を現金と取り違えた → 現金の残高は現金のT勘定だけで決まる)", () => {
    const m = misconceptionMap.get("total_assets_as_cash")!;
    expect(m.name).toBe("資産の合計と現金の残高の取り違え");
    expect(m.description).toContain("資産の合計");
    expect(m.correct).toContain("T勘定");
    expect(m.remediation).toBe("bookkeeping-basics/five-elements");
  });
});
