import { describe, expect, it } from "vitest";
import { unitMap } from "./content";
import { gradePost } from "./grading";

// Issue #836: 売却で消す累計額を建物減価償却累計額にすると、車両運搬具・備品・総称には付く
// 誤解「累計額はどの資産の分でもよい」が建物だけ付かず、汎用文に落ちていた
const postAt = (unit: string, transaction: string) => {
  const task = unitMap.get(unit)!.steps.map((s) => s.task).find((t) => t.type === "post" && t.transaction.startsWith(transaction));
  if (task?.type !== "post") throw new Error(`postが見つからない: ${transaction}`);
  return task;
};

// 正解の仕訳のうち、累計額の科目だけを建物に置き換える
const withBuilding = (task: ReturnType<typeof postAt>) => ({
  debit: task.answer.debit.map((l) => (l.account.startsWith("accumulated_depreciation") ? { ...l, account: "accumulated_depreciation_building" } : l)),
  credit: task.answer.credit,
});

describe.each([
  { name: "期中の売却 マシンを売る", task: postAt("depreciation/sale-during-period", "9月30日、コーヒーマシン"), correct: "備品減価償却累計額" },
  { name: "期中の売却 スクーターを売る", task: postAt("depreciation/sale-during-period", "12月31日、スクーター"), correct: "車両運搬具減価償却累計額" },
  { name: "固定資産の売却 軽バンを売る", task: postAt("depreciation/sale-of-fixed-assets", "4月1日、軽バン"), correct: "車両運搬具減価償却累計額" },
  { name: "固定資産の売却 マシンを売る", task: postAt("depreciation/sale-of-fixed-assets", "4月1日、コーヒーマシン"), correct: "備品減価償却累計額" },
])("$name", ({ task, correct }) => {
  it("建物減価償却累計額で消すと、資産ごとの累計額の誤解が付く", () => {
    const result = gradePost(task, withBuilding(task));
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("accumulated_depreciation_any_asset");
    expect(result.feedback).toContain("建物減価償却累計額");
    expect(result.feedback).toContain(correct);
  });
});
