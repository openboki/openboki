import { describe, expect, it } from "vitest";
import type { JournalEntry } from "./accounting";
import { unitMap } from "./content";
import { gradePost } from "./grading";

// Issue #1094: 減価償却の仕訳で借方に備品を書くと、説明文は「備品が増えてしまう」なのに
// 貸方で資産を直接減らす誤解「資産を直接減らす」が付いていた
const postAt = (unit: string, transaction: string) => {
  const task = unitMap.get(unit)!.steps.map((s) => s.task).find((t) => t.type === "post" && t.transaction.startsWith(transaction));
  if (task?.type !== "post") throw new Error(`postが見つからない: ${transaction}`);
  return task;
};
const entry = (debit: string, credit: string, amount: number): JournalEntry => ({
  debit: [{ account: debit, amount }],
  credit: [{ account: credit, amount }],
});

const tasks = [
  { name: "減価償却とは何か1年目", task: postAt("depreciation/what-is-depreciation", "決算にあたり"), amount: 100000 },
  { name: "減価償却とは何か2年目", task: postAt("depreciation/what-is-depreciation", "2年目の決算"), amount: 100000 },
  { name: "定額法 マシン", task: postAt("depreciation/straight-line", "決算にあたり、コーヒーマシン"), amount: 50000 },
];

describe.each(tasks)("$nameで借方に備品を書く", ({ task, amount }) => {
  it.each(["accumulated_depreciation_equipment", "depreciation_expense"])("備品 / %s に「費用と資産の混同」を付ける", (credit) => {
    const result = gradePost(task, entry("equipment", credit, amount));
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("expense_as_asset");
    expect(result.feedback).toContain("マシンの金額が増えてしまいます");
  });

  it("貸方で備品を直接減らす誤答は「資産を直接減らす」のまま", () => {
    expect(gradePost(task, entry("depreciation_expense", "equipment", amount)).misconception).toBe("direct_writeoff_vs_contra");
  });
});
