import { describe, expect, it } from "vitest";
import { type TaskOf, gradeDebug } from "./grading";
import { unitMap } from "./content";

// Issue #838: 「航海の儲けと複式の発見」ステップ6(写し忘れを見つける)で、写し忘れた行の左を現金に書き換えると、
// ステップ4の同じ形に付く誤解「後払いで売っても現金が増える」が付かず汎用文だけが出ていた
function task() {
  const t = unitMap.get("birth-of-double-entry/venture-profit-and-double-entry")!.steps[5].task;
  if (t.type !== "debug") throw new Error("debugではない");
  return t as TaskOf<"debug">;
}

describe("写し忘れた行の左を現金に書き換える", () => {
  it("現金50 / ワイン(クレタ航海)50にすると、後払いの売りの誤解が付き、左はもとのままでよいことを言う", () => {
    const result = gradeDebug(task(), {
      index: 2,
      entry: { debit: [{ account: "cash", amount: 50 }], credit: [{ account: "wine_voyage", amount: 50 }] },
    });
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("credit_sale_as_cash_receipt");
    expect(result.feedback).toContain("まだ受け取っていません");
    expect(result.feedback).toContain("ジョヴァンニの左");
    expect(result.feedback).toContain("ワイン(クレタ航海)");
  });

  it("右を現金にした形(#690)は引き続き「空いた側を現金で埋める」のまま", () => {
    const result = gradeDebug(task(), {
      index: 2,
      entry: { debit: [{ account: "giovanni", amount: 50 }], credit: [{ account: "cash", amount: 50 }] },
    });
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("cash_fills_missing_side");
  });
});
