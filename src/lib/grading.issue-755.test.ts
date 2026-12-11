import { describe, expect, it } from "vitest";
import { unitMap } from "./content";
import { gradeDebug, gradePost } from "./grading";

// Issue #755: 「航海の儲けと複式の発見」で売った額の右を商品の口ではなく元手にすると、誤解が付かず汎用文だけが出ていた
const GENERIC = "どのページの左と右に書くかを見直して";

describe("売った額の右を元手に書く", () => {
  const unit = unitMap.get("birth-of-double-entry/venture-profit-and-double-entry")!;
  const sale = unit.steps[3].task;
  const debug = unit.steps[5].task;
  if (sale.type !== "post" || debug.type !== "debug") throw new Error("ステップの型が想定と違う");

  it("ステップ4の貸方元手はventure_sales_as_profitで、まず胡椒のページの右に書くと言う", () => {
    const result = gradePost(sale, {
      debit: [{ account: "giovanni", amount: 60 }],
      credit: [{ account: "owner_capital", amount: 60 }],
    }, undefined, unit.kind);
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("venture_sales_as_profit");
    expect(result.feedback).toContain("胡椒");
    expect(result.feedback).not.toContain(GENERIC);
  });

  it("ステップ6の写し忘れを貸方元手で埋めると、同じ誤解でワインのページの右だと言う", () => {
    const result = gradeDebug(debug, {
      index: 2,
      entry: { debit: [{ account: "giovanni", amount: 50 }], credit: [{ account: "owner_capital", amount: 50 }] },
    }, undefined, unit.kind);
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("venture_sales_as_profit");
    expect(result.feedback).toContain("ワイン");
    expect(result.feedback).not.toContain(GENERIC);
  });

  it("従来の取り違え(貸方ワイン、貸方胡椒、貸方現金)は変わらない", () => {
    expect(gradePost(sale, { debit: [{ account: "giovanni", amount: 60 }], credit: [{ account: "wine_voyage", amount: 60 }] }, undefined, unit.kind).misconception).toBe("venture_account_mixed");
    expect(gradeDebug(debug, { index: 2, entry: { debit: [{ account: "giovanni", amount: 50 }], credit: [{ account: "pepper_voyage", amount: 50 }] } }, undefined, unit.kind).misconception).toBe("venture_account_mixed");
    expect(gradeDebug(debug, { index: 2, entry: { debit: [{ account: "giovanni", amount: 50 }], credit: [{ account: "cash", amount: 50 }] } }, undefined, unit.kind).misconception).toBe("cash_fills_missing_side");
  });
});
