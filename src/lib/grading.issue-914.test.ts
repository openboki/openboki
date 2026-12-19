import { describe, expect, it } from "vitest";
import { type TaskOf, gradeDebug, gradePost } from "./grading";
import { misconceptionMap, unitMap } from "./content";

// Issue #914: 「航海の儲けと複式の発見」で、ステップ4(後払いの売り)の右を現金にした誤答と、
// ステップ6(写し忘れ)の左か右をマッテオにした誤答に、同じ単元の別のステップでは付く誤解が付かず汎用文だけが出ていた
const unit = () => unitMap.get("birth-of-double-entry/venture-profit-and-double-entry")!;
function postTask() {
  const t = unit().steps[3].task;
  if (t.type !== "post") throw new Error("postではない");
  return t as TaskOf<"post">;
}
function debugTask() {
  const t = unit().steps[5].task;
  if (t.type !== "debug") throw new Error("debugではない");
  return t as TaskOf<"debug">;
}

describe("ステップ4: 後払いの売りの右を現金にする", () => {
  it("ジョヴァンニ60 / 現金60に、片方の側を現金で埋める誤解が付く", () => {
    const result = gradePost(postTask(), { debit: [{ account: "giovanni", amount: 60 }], credit: [{ account: "cash", amount: 60 }] });
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("cash_fills_missing_side");
    expect(result.feedback).toContain("現金は動いていません");
    expect(result.feedback).toContain("胡椒(アレクサンドリア航海)");
  });

  it("誤解の名前と説明は、写し忘れの行に限らず新しく書く行にも当たる", () => {
    const m = misconceptionMap.get("cash_fills_missing_side")!;
    expect(m.name).toBe("片方の側を現金で埋める");
    expect(m.description).not.toContain("写していない行の空いた側");
  });
});

describe("ステップ6: 写し忘れた行の相手をマッテオにする", () => {
  it("ジョヴァンニ50 / マッテオ50に、人名勘定の相手を取り違える誤解が付く", () => {
    const result = gradeDebug(debugTask(), { index: 2, entry: { debit: [{ account: "giovanni", amount: 50 }], credit: [{ account: "matteo", amount: 50 }] } });
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("personal_account_wrong_party");
    expect(result.feedback).toContain("ワイン(クレタ航海)");
  });

  it("マッテオ50 / ワイン(クレタ航海)50にも、人名勘定の相手を取り違える誤解が付く", () => {
    const result = gradeDebug(debugTask(), { index: 2, entry: { debit: [{ account: "matteo", amount: 50 }], credit: [{ account: "wine_voyage", amount: 50 }] } });
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("personal_account_wrong_party");
    expect(result.feedback).toContain("ジョヴァンニ");
  });

  it("右を現金にした形(#690)は引き続き現金で埋める誤解のまま", () => {
    const result = gradeDebug(debugTask(), { index: 2, entry: { debit: [{ account: "giovanni", amount: 50 }], credit: [{ account: "cash", amount: 50 }] } });
    expect(result.misconception).toBe("cash_fills_missing_side");
  });
});
