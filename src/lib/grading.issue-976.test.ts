import { describe, expect, it } from "vitest";
import { type JournalEntry } from "./accounting";
import { accountMap, unitMap } from "./content";
import { type TaskOf, gradeCalc } from "./grading";
import { buildStatements, computeBalances } from "./ledger";

// Issue #976: 「5つの要素と仕訳」のステップ8・9のcalcは、答え(当期純利益30,000、資産合計1,330,000)が
// その時点の結果の表の合計欄にそのまま出ていて、計算せずに写して正解できた。
// 問いは表に無い数字(家賃を変えた当期純利益、追加で払った後の現金の残高)にする
const unit = unitMap.get("bookkeeping-basics/five-elements")!;

function calc(step: number) {
  const t = unit.steps[step].task;
  if (t.type !== "calc") throw new Error(`ステップ${step + 1}がcalcではない`);
  return t as TaskOf<"calc">;
}

// ステップ7までの正解を記帳した帳簿から、結果ペインと同じ財務諸表を組み立てる
const entries: JournalEntry[] = unit.steps.slice(0, 7).flatMap((s) => {
  const t = s.task;
  if (t.type === "post") return [t.answer];
  if (t.type === "predict") return [t.entry];
  return [];
});
const balances = computeBalances([], entries, accountMap);
const statements = buildStatements(balances, accountMap);
const shown = new Set([statements.netIncome, statements.totalAssets, statements.totalLiabilities, statements.totalEquity, statements.totalRevenue, statements.totalExpense, ...balances.values()]);

describe("ステップ8: 家賃を変えた当期純利益", () => {
  const task = calc(7);
  it("帳簿は当期純利益30,000・資産合計1,330,000で、答えはどちらでもなく、表のどの金額とも違う", () => {
    expect(statements.netIncome).toBe(30000);
    expect(statements.totalAssets).toBe(1330000);
    expect(shown.has(task.answer)).toBe(false);
  });
  it("表の当期純利益をそのまま写すと、家賃が変わったことを指す説明が出る", () => {
    const r = gradeCalc(task, statements.netIncome);
    expect(r.correct).toBe(false);
    expect(r.misconception).toBeUndefined();
    expect(r.feedback).toContain("70,000");
  });
  it.each([
    ["借入金を収益に足した", 310000, "revenue_equals_cash_in"],
    ["マシン代を費用にした", -590000, "expense_at_payment"],
    ["売上をそのまま答えた", 80000, "revenue_is_profit"],
    ["費用を足した", 150000, "expense_added_to_profit"],
  ] as const)("%s誤答に誤解が付く", (_, value, misconception) => {
    const r = gradeCalc(task, value);
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe(misconception);
  });
  it("売上80,000 − 家賃70,000が正解", () => {
    expect(gradeCalc(task, 80000 - 70000).correct).toBe(true);
  });
});

describe("ステップ9: 追加で払った後の現金の残高", () => {
  const task = calc(8);
  it("答えは表のどの金額とも違う", () => {
    expect(balances.get("cash")).toBe(730000);
    expect(shown.has(task.answer)).toBe(false);
  });
  it("T勘定の残高をそのまま写すと、払う前の残高だと伝える", () => {
    const r = gradeCalc(task, balances.get("cash")!);
    expect(r.correct).toBe(false);
    expect(r.misconception).toBeUndefined();
    expect(r.feedback).toContain("払う前の残高");
  });
  it.each([
    ["払った分を左に足した", 780000, "outflow_on_debit"],
    ["資産の合計から引いた", 1280000, "total_assets_as_cash"],
  ] as const)("%s誤答に誤解が付く", (_, value, misconception) => {
    const r = gradeCalc(task, value);
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe(misconception);
  });
  it("現金の残高730,000 − 50,000が正解", () => {
    expect(gradeCalc(task, balances.get("cash")! - 50000).correct).toBe(true);
  });
});
