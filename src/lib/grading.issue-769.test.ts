import { describe, expect, it } from "vitest";
import { unitMap } from "./content";
import { gradePost, type TaskOf } from "./grading";
import type { JournalEntry } from "./accounting";

// Issue #769: 期中の売却で、累計額に積んでから消す合算形のまま売却損・売却益の行を書かずに記帳すると、
// 貸借が合わないのに「考え方は合っています」とだけ出て差額の書き漏れに触れなかった
type PostTask = TaskOf<"post">;

function findPost(unitId: string, account: string, side: "debit" | "credit"): PostTask {
  const unit = unitMap.get(unitId);
  if (!unit) throw new Error(`単元が無い: ${unitId}`);
  for (const step of unit.steps) {
    const task = step.task;
    if (task?.type !== "post") continue;
    if (task.answer[side].some((l) => l.account === account)) return task;
  }
  throw new Error(`post課題が無い: ${unitId} ${account}`);
}

function grade(task: PostTask, entry: JournalEntry) {
  const result = gradePost(task, entry);
  expect(result.correct).toBe(false);
  expect(result.misconception).toBeUndefined();
  return result.feedback;
}

describe("期中の売却 ステップ4(マシンの売却損)", () => {
  const task = findPost("depreciation/sale-during-period", "loss_on_sale_of_fixed_assets", "debit");
  const credit = [{ account: "equipment", amount: 720000 }];
  const sum = (debitAcc: string, creditAcc: string): JournalEntry => ({
    debit: [{ account: "cash", amount: 400000 }, { account: debitAcc, amount: 300000 }, { account: "depreciation_expense", amount: 60000 }],
    credit: [...credit, { account: creditAcc, amount: 60000 }],
  });

  it("合算形で売却損の行が無いと、貸借の不一致と売却損20,000の書き漏れを言う", () => {
    const feedback = grade(task, sum("accumulated_depreciation_equipment", "accumulated_depreciation_equipment"));
    expect(feedback).toContain("760,000");
    expect(feedback).toContain("780,000");
    expect(feedback).toContain("固定資産売却損として左に足しましょう");
    expect(feedback).not.toContain("合わせると、この形になります");
  });

  it("総称の累計額で書いた合算形でも同じ案内になる", () => {
    const feedback = grade(task, sum("accumulated_depreciation", "accumulated_depreciation"));
    expect(feedback).toContain("固定資産売却損として左に足しましょう");
  });

  it("左右で累計額の科目名を混ぜた合算形でも、書き漏れと科目名のそろえ方を言う", () => {
    for (const [d, c] of [["accumulated_depreciation_equipment", "accumulated_depreciation"], ["accumulated_depreciation", "accumulated_depreciation_equipment"]]) {
      const feedback = grade(task, sum(d, c));
      expect(feedback).toContain("固定資産売却損として左に足しましょう");
      expect(feedback).toContain("同じ科目にそろえましょう");
    }
  });

  it("売却損の行を含み貸借の合う合算形は、これまでどおり考え方を認める", () => {
    const entry = sum("accumulated_depreciation_equipment", "accumulated_depreciation_equipment");
    entry.debit.push({ account: "loss_on_sale_of_fixed_assets", amount: 20000 });
    const feedback = grade(task, entry);
    expect(feedback).toContain("考え方は合っています");
    expect(feedback).toContain("合わせると、この形になります");
  });
});

describe("期中の売却 ステップ7(スクーターの売却益)", () => {
  const task = findPost("depreciation/sale-during-period", "gain_on_sale_of_fixed_assets", "credit");
  const sum = (debitAcc: string, creditAcc: string): JournalEntry => ({
    debit: [{ account: "accounts_receivable_other", amount: 210000 }, { account: debitAcc, amount: 162000 }, { account: "depreciation_expense", amount: 54000 }],
    credit: [{ account: "vehicle", amount: 360000 }, { account: creditAcc, amount: 54000 }],
  });

  it("合算形で売却益の行が無いと、貸借の不一致と売却益12,000の書き漏れを言う", () => {
    const feedback = grade(task, sum("accumulated_depreciation_vehicle", "accumulated_depreciation_vehicle"));
    expect(feedback).toContain("426,000");
    expect(feedback).toContain("414,000");
    expect(feedback).toContain("固定資産売却益として右に足しましょう");
    expect(feedback).not.toContain("合わせると、この形になります");
  });

  it("総称と個別を混ぜた合算形でも同じ案内になる", () => {
    for (const [d, c] of [
      ["accumulated_depreciation", "accumulated_depreciation"],
      ["accumulated_depreciation_vehicle", "accumulated_depreciation"],
      ["accumulated_depreciation", "accumulated_depreciation_vehicle"],
    ]) {
      expect(grade(task, sum(d, c))).toContain("固定資産売却益として右に足しましょう");
    }
  });

  it("売却益の行を含み貸借の合う合算形は、これまでどおり考え方を認める", () => {
    const entry = sum("accumulated_depreciation_vehicle", "accumulated_depreciation_vehicle");
    entry.credit.push({ account: "gain_on_sale_of_fixed_assets", amount: 12000 });
    expect(grade(task, entry)).toContain("合わせると、この形になります");
  });
});
