import { describe, expect, it } from "vitest";
import { unitMap } from "./content";
import { gradePost } from "./grading";

// Issue #794: 絹の口のもうけ30の振替で、ジョヴァンニのページに書くと誤解が付かず汎用文だけが出ていた。
// ステップ4で「代金はジョヴァンニがこちらに負う」と見た学習者が、もうけも彼のページに足すと考える形
const task = (() => {
  const t = unitMap
    .get("birth-of-double-entry/venetian-method-and-pacioli")!
    .steps.map((s) => s.task)
    .find((t) => t.type === "post" && t.transaction.startsWith("絹の口のもうけ"));
  if (t?.type !== "post") throw new Error("絹の口のもうけのpostが見つからない");
  return t;
})();

describe("ヴェネツィア式とパチョーリ ステップ6", () => {
  it("左ジョヴァンニ30・右利益と損失30は、人名勘定の相手違いと説明する", () => {
    const result = gradePost(task, { debit: [{ account: "giovanni", amount: 30 }], credit: [{ account: "profit_and_loss", amount: 30 }] });
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("personal_account_wrong_party");
    expect(result.feedback).toContain("絹(フランドル航海)");
  });

  it("左絹30・右ジョヴァンニ30も、人名勘定の相手違いと説明する", () => {
    const result = gradePost(task, { debit: [{ account: "cloth_venture", amount: 30 }], credit: [{ account: "giovanni", amount: 30 }] });
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("personal_account_wrong_party");
    expect(result.feedback).toContain("利益と損失");
  });
});
