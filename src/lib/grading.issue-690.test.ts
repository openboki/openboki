import { describe, expect, it } from "vitest";
import { misconceptionMap, unitAccountList, unitMap } from "./content";
import { gradeDebug, type TaskOf } from "./grading";

// Issue #690: 「写し忘れを見つける」で写し忘れた行の右を現金50で埋めると、借方現金用の誤解
// credit_sale_as_cash_receipt(現金のページの左に書いている)と受け取り前提の説明が付き、誤答の向きと逆だった
const venture = unitMap.get("birth-of-double-entry/venture-profit-and-double-entry")!;
const accounts = new Map(unitAccountList(venture.scenario.accounts).map((a) => [a.id, a]));
const task = venture.steps[5].task as TaskOf<"debug">;

describe("航海の儲けと複式の発見 ステップ6: 右を現金で埋めた誤答", () => {
  const entry = { debit: [{ account: "giovanni", amount: 50 }], credit: [{ account: "cash", amount: 50 }] };
  const r = gradeDebug(task, { index: 2, entry }, accounts);

  it("現金を左に書いた誤解は付かず、右に現金を書いた向きの誤解が付く", () => {
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("cash_fills_missing_side");
    const m = misconceptionMap.get(r.misconception!)!;
    expect(m.description).toContain("右");
    expect(m.description).not.toContain("現金のページの左");
  });

  it("説明は現金が出ていったことになる向きの誤りを指し、受け取り前提の文を使わない", () => {
    expect(r.feedback).toContain("出ていった");
    expect(r.feedback).toContain("ワイン");
    expect(r.feedback).not.toContain("代金はまだ受け取っていません");
  });

  it("ステップ4の借方現金は、これまで通り後払いで売っても現金が増える誤解のまま", () => {
    const step4 = venture.steps[3].task as TaskOf<"post">;
    const p = step4.wrong_patterns.find((p) => "debit" in p.match && p.match.debit?.[0]?.account === "cash");
    expect(p?.misconception).toBe("credit_sale_as_cash_receipt");
  });
});
