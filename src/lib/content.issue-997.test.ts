import { describe, expect, it } from "vitest";
import { unitMap } from "./content";
import { gradePost } from "./grading";

// Issue #997: 胡椒の口のもうけ30を元手へ移す振替の相手をジョヴァンニ・マッテオにすると、汎用文だけで
// ステップ4では付く誤解「人名勘定の相手を取り違える」が付かなかった
const task = (() => {
  const t = unitMap
    .get("birth-of-double-entry/venture-profit-and-double-entry")!
    .steps.map((s) => s.task)
    .find((t) => t.type === "post" && t.transaction.startsWith("胡椒の航海のもうけ"));
  if (t?.type !== "post") throw new Error("もうけを元手に移すpostが見つからない");
  return t;
})();

describe("航海の儲けと複式の発見 ステップ7", () => {
  it.each([
    ["giovanni", "ジョヴァンニ"],
    ["matteo", "マッテオ"],
  ])("左胡椒30・右%s 30は、人名勘定の相手違いと説明する", (account, name) => {
    const result = gradePost(task, { debit: [{ account: "pepper_voyage", amount: 30 }], credit: [{ account, amount: 30 }] });
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("personal_account_wrong_party");
    expect(result.feedback).toContain(name);
    expect(result.feedback).toContain("元手");
  });

  it.each([
    ["giovanni", "ジョヴァンニ"],
    ["matteo", "マッテオ"],
  ])("左%s 30・右元手30も、人名勘定の相手違いと説明する", (account, name) => {
    const result = gradePost(task, { debit: [{ account, amount: 30 }], credit: [{ account: "owner_capital", amount: 30 }] });
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("personal_account_wrong_party");
    expect(result.feedback).toContain(name);
    expect(result.feedback).toContain("胡椒(アレクサンドリア航海)");
  });

  it("金額が60の人名勘定は、先にかかった額の誤解を返す", () => {
    const result = gradePost(task, { debit: [{ account: "pepper_voyage", amount: 60 }], credit: [{ account: "giovanni", amount: 60 }] });
    expect(result.misconception).toBe("venture_costs_only_price");
  });
});
