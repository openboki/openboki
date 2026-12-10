import { describe, expect, it } from "vitest";
import { accountMap, unitMap } from "./content";
import { gradePost, type TaskOf } from "./grading";

// Issue #669: 「返品と運賃」ステップ2で左を繰越商品・右を売掛金に、ステップ4で左を買掛金にすると、
// 既存の誤解「仕入は資産」「売掛金と買掛金の取り違え」で説明できるのに汎用文だけが出ていた
function postTask(stepIndex: number): TaskOf<"post"> {
  const unit = unitMap.get("merchandise/returns-and-costs");
  if (!unit) throw new Error("単元が見つからない");
  const task = unit.steps[stepIndex].task;
  if (task.type !== "post") throw new Error(`ステップ${stepIndex + 1}はpostではない`);
  return task;
}

const line = (account: string, amount: number) => ({ account, amount });

describe("返品と運賃の定義外だった誤答(Issue #669)", () => {
  it("ステップ2: 左を繰越商品にすると「仕入は資産」が付く", () => {
    const task = postTask(1);
    for (const entry of [
      { debit: [line("merchandise_inventory", 52000)], credit: [line("accounts_payable", 50000), line("cash", 2000)] },
      { debit: [line("merchandise_inventory", 50000)], credit: [line("accounts_payable", 50000)] },
    ]) {
      const result = gradePost(task, entry, accountMap);
      expect(result.correct).toBe(false);
      expect(result.misconception).toBe("purchase_is_asset");
    }
  });

  it("ステップ2: 右を売掛金にすると「売掛金と買掛金の取り違え」が付く", () => {
    const result = gradePost(postTask(1), { debit: [line("purchases", 52000)], credit: [line("accounts_receivable", 50000), line("cash", 2000)] }, accountMap);
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("receivable_payable_confused");
  });

  it("ステップ4: 左を買掛金にすると「売掛金と買掛金の取り違え」が付く", () => {
    const result = gradePost(
      postTask(3),
      { debit: [line("accounts_payable", 30000), line("shipping_expense", 1500)], credit: [line("sales", 30000), line("cash", 1500)] },
      accountMap,
    );
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("receivable_payable_confused");
  });
});
