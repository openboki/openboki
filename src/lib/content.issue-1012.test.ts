import { describe, expect, it } from "vitest";
import { type TaskOf, gradeCalc, gradePost } from "./grading";
import { misconceptionMap, unitMap } from "./content";

// Issue #1012: ヴェネツィア式とパチョーリのステップ5で、胡椒の損を引いた20を答えると
// 誤解名「損を引かずに今年のもうけ」が出て、損を引いた学習者の入力と逆のことを言っていた。
// 20は口のもうけと今年のもうけの取り違えで、既存の誤解の説明がそのまま当てはまらないので、
// 誤解カードを外して個別の説明文だけを出す(ステップ8の付け方は変えない)
const unit = unitMap.get("birth-of-double-entry/venetian-method-and-pacioli")!;

function task<T extends "post" | "calc">(step: number, type: T) {
  const t = unit.steps[step].task;
  if (t.type !== type) throw new Error(`${type}ではない`);
  return t as TaskOf<T>;
}

describe("ステップ5: 絹の口のもうけ", () => {
  it("胡椒の損を引いた20は不正解で、誤解は付かず、個別の説明文が出る", () => {
    const r = gradeCalc(task(4, "calc"), 20);
    expect(r.correct).toBe(false);
    expect(r.misconception).toBeUndefined();
    expect(r.feedback).toContain("今年全体のもうけ");
    expect(r.feedback).toContain("絹の口だけのもうけ");
  });

  it("20の誤答パターンには、誤解を付けない理由が書いてある", () => {
    const pattern = task(4, "calc").wrong_patterns.find((p) => p.match === 20)!;
    expect(pattern.no_misconception).toBeTruthy();
    expect(pattern.misconception).toBeUndefined();
  });
});

describe("ステップ8: 帳簿を閉じる", () => {
  it.each([30, 40, 10])("%iを元手へ移すと、損を引かずに今年のもうけとする誤解が付いたまま", (amount) => {
    const r = gradePost(task(7, "post"), {
      debit: [{ account: "profit_and_loss", amount }],
      credit: [{ account: "owner_capital", amount }],
    }, undefined, "history");
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("year_profit_ignores_loss");
  });
});

it("誤解の説明は、口ごとのもうけと今年のもうけの取り違えを言わない", () => {
  const m = misconceptionMap.get("year_profit_ignores_loss")!;
  expect(m.name).toBe("損を引かずに今年のもうけ");
  expect(m.description).not.toContain("口ごとのもうけと今年のもうけ");
});
