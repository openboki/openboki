import { describe, expect, it } from "vitest";
import { misconceptionMap, unitAccountList, unitMap } from "./content";
import { gradeDebug, type TaskOf } from "./grading";

// Issue #712: 「写し忘れを見つける」で写し忘れた行を貸借逆に直すと、汎用文「借方と貸方が逆です」だけで、
// ステップ4の同じ形に付く誤解「人名勘定の左右をお金や物の向きで決める」が付かなかった
const venture = unitMap.get("birth-of-double-entry/venture-profit-and-double-entry")!;
const accounts = new Map(unitAccountList(venture.scenario.accounts).map((a) => [a.id, a]));
const task = venture.steps[5].task as TaskOf<"debug">;
const grade = (debit: [string, number], credit: [string, number]) =>
  gradeDebug(task, { index: 2, entry: { debit: [{ account: debit[0], amount: debit[1] }], credit: [{ account: credit[0], amount: credit[1] }] } }, accounts, "history");

describe("航海の儲けと複式の発見 ステップ6: 写し忘れた行を貸借逆に直した誤答", () => {
  const r = grade(["wine_voyage", 50], ["giovanni", 50]);

  it("ステップ4と同じ、人名勘定の左右を物の向きで決める誤解が付く", () => {
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("personal_account_by_cash_direction");
    expect(misconceptionMap.has(r.misconception!)).toBe(true);
  });

  it("説明はワインに合わせ、彼がこちらに負うので左だと言う", () => {
    expect(r.feedback).toContain("ワイン");
    expect(r.feedback).toContain("負");
    expect(r.feedback).toContain("左");
  });

  it("向きは合っていて金額だけ違う答え(右をワイン30)には付かない", () => {
    const r = grade(["giovanni", 50], ["wine_voyage", 30]);
    expect(r.misconception).toBeUndefined();
    expect(r.feedback).toContain("金額");
  });

  it("右を胡椒・現金にした誤答の誤解は変わらない", () => {
    expect(grade(["giovanni", 50], ["pepper_voyage", 50]).misconception).toBe("venture_account_mixed");
    expect(grade(["giovanni", 50], ["cash", 50]).misconception).toBe("cash_fills_missing_side");
  });
});
