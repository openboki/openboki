import { describe, expect, it } from "vitest";
import { unitMap } from "./content";
import { gradeCalc } from "./grading";

// Issue #910: 貸したお金、借りたお金の利息の計算(ステップ5)の答えが、ステップ4で記帳した3,000円そのものだった
const unit = unitMap.get("receivables-and-payables/loans")!;
const paid = unit.steps[3].task;
const calc = unit.steps[4].task;
if (paid.type !== "post" || calc.type !== "calc") throw new Error("ステップ4がpost、ステップ5がcalcではない");

describe("貸したお金、借りたお金 ステップ5の利息の計算", () => {
  it("答えはステップ4で払った利息とも、ステップ3で受け取った利息とも違う", () => {
    expect(calc.answer).not.toBe(paid.answer.debit[0].amount);
    expect(calc.answer).not.toBe(2000);
  });

  it("ステップ4の金額をそのまま入れると、期間の読み落としを指す説明が出る", () => {
    const result = gradeCalc(calc, paid.answer.debit[0].amount);
    expect(result.correct).toBe(false);
    expect(result.feedback).toContain("3か月");
  });

  it.each([
    ["1年分のまま", 6000, "interest_full_year_for_months"],
    ["月数をそのまま掛けた", 18000, "interest_months_not_divided"],
  ] as const)("%s誤答に誤解が付く", (_, value, misconception) => {
    const result = gradeCalc(calc, value);
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe(misconception);
  });

  it("元本 × 年利率 × 3/12で計算した金額が正解になる", () => {
    expect(gradeCalc(calc, 300000 * 0.02 * (3 / 12)).correct).toBe(true);
  });
});
