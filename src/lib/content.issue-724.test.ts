import { describe, expect, it } from "vitest";
import { type TaskOf, gradePost } from "./grading";
import { accountMap, misconceptionMap, unitMap } from "./content";

// Issue #724: お金の動かない振替(期首の商品を仕入へ、原因不明の不足を雑損へ)を貸借逆にすると、
// 現金・預金の出入りで向きを説明する誤解「お金が出ていく側を左に書く」が付いていた
function postTask(unitId: string, step: number) {
  const t = unitMap.get(unitId)!.steps[step].task;
  if (t.type !== "post") throw new Error("postではない");
  return t as TaskOf<"post">;
}

describe("売れ残りと売上原価 ステップ3: 期首の商品を仕入へ", () => {
  const task = postTask("merchandise/cost-of-goods-sold", 2);

  it("貸借逆(繰越商品 / 仕入)は、期首の商品を仕入から引く向きなので足し引きの取り違えが付く", () => {
    const r = gradePost(task, { debit: [{ account: "merchandise_inventory", amount: 15000 }], credit: [{ account: "purchases", amount: 15000 }] }, accountMap);
    expect(r.correct).toBe(false);
    expect(r.feedback).toContain("売れ残りを取り出すときの向き");
    expect(r.misconception).toBe("inventory_add_subtract_confused");
    expect(misconceptionMap.get(r.misconception!)?.correct).not.toContain("現金や預金");
  });

  it("売れ残りの金額22,000で逆に書いても同じ誤解が付く", () => {
    const r = gradePost(task, { debit: [{ account: "merchandise_inventory", amount: 22000 }], credit: [{ account: "purchases", amount: 22000 }] }, accountMap);
    expect(r.misconception).toBe("inventory_add_subtract_confused");
  });
});

describe("金庫のお金が合わない ステップ5: 決算で片づける", () => {
  it("貸借逆(現金過不足 / 雑損)は、個別の説明だけで誤解は付かない", () => {
    const task = postTask("cash-and-deposits/cash-over-and-short", 4);
    const r = gradePost(task, { debit: [{ account: "cash_over_and_short", amount: 1000 }], credit: [{ account: "miscellaneous_loss", amount: 1000 }] }, accountMap);
    expect(r.correct).toBe(false);
    expect(r.feedback).toContain("現金過不足を消すので右");
    expect(r.misconception).toBeUndefined();
    const swapped = task.wrong_patterns.find((p) => typeof p.match === "object" && "swapped" in p.match);
    expect(swapped?.no_misconception).toBeTruthy();
  });
});
