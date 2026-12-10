import { describe, expect, it } from "vitest";
import { misconceptionMap, unitMap } from "./content";
import { type TaskOf, gradePost } from "./grading";

// Issue #704: 「減価償却とは何か」ステップ8(2年目の決算)で減価償却費 / 備品減価償却累計額を
// 累計の200,000で書くと、1年分と累計額の取り違えに触れず「金額をもう一度確かめましょう」だけが出ていた
const unit = unitMap.get("depreciation/what-is-depreciation")!;
const posts = unit.steps.filter((s) => s.task?.type === "post" && s.task.answer.debit[0].account === "depreciation_expense");
const task = posts[posts.length - 1].task as TaskOf<"post">;
const line = (account: string, amount: number) => ({ account, amount });

describe("減価償却とは何か ステップ8の減価償却費 / 備品減価償却累計額200,000", () => {
  it("2年目の決算の課題を対象にしている", () => {
    expect(posts).toHaveLength(2);
    expect(task.transaction).toContain("2年目");
  });

  it("1年分と累計額の取り違えを説明し、誤解IDを返す", () => {
    const result = gradePost(task, { debit: [line("depreciation_expense", 200000)], credit: [line("accumulated_depreciation_equipment", 200000)] });
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("accumulated_as_annual_expense");
    expect(result.feedback).toContain("200,000");
    expect(result.feedback).toContain("100,000");
    expect(result.feedback).not.toContain("金額をもう一度確かめましょう");
  });

  it("帳簿価額の500,000は従来どおり帳簿価額の案内", () => {
    const result = gradePost(task, { debit: [line("depreciation_expense", 500000)], credit: [line("accumulated_depreciation_equipment", 500000)] });
    expect(result.misconception).toBeUndefined();
    expect(result.feedback).toContain("帳簿価額");
  });

  it("貸借がそろっていない200,000 / 100,000は従来どおり貸借不一致の案内", () => {
    const result = gradePost(task, { debit: [line("depreciation_expense", 200000)], credit: [line("accumulated_depreciation_equipment", 100000)] });
    expect(result.misconception).toBeUndefined();
    expect(result.feedback).toContain("そろっていません");
  });

  it("200,000でも右が総称の減価償却累計額なら「累計額はどの資産の分でもよい」のまま", () => {
    const result = gradePost(task, { debit: [line("depreciation_expense", 200000)], credit: [line("accumulated_depreciation", 200000)] });
    expect(result.misconception).toBe("accumulated_depreciation_any_asset");
  });

  it("誤解の定義は累計額が1年分の積み上げだと書く", () => {
    const mis = misconceptionMap.get("accumulated_as_annual_expense")!;
    expect(mis.concepts).toContain("depreciation");
    expect(mis.correct).toContain("1年分");
    expect(mis.remediation).toBe("depreciation/what-is-depreciation");
  });
});
