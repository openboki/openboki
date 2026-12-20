import { describe, expect, it } from "vitest";
import { type TaskOf, gradePost } from "./grading";
import { unitMap } from "./content";

// Issue #1072: ヴェネツィア式とパチョーリのステップ7「損も同じページへ」が、向きの逆になる損の振替
// (利益と損失10 / 胡椒10)をobserveで自動で記帳し、学習者は一度も自分で組み立てなかった。
// ステップ6の誤答の説明が「次のステップで別に行います」と案内するとおり、学習者が記帳するpostにする
const unit = unitMap.get("birth-of-double-entry/venetian-method-and-pacioli")!;
const step = unit.steps[6];

function post() {
  if (step.task.type !== "post") throw new Error("postではない");
  return step.task as TaskOf<"post">;
}

type Line = readonly [string, number];
const grade = (debit: readonly Line[], credit: readonly Line[]) =>
  gradePost(post(), {
    debit: debit.map(([account, amount]) => ({ account, amount })),
    credit: credit.map(([account, amount]) => ({ account, amount })),
  }, undefined, "history");

describe("ステップ7: 損も同じページへ", () => {
  it("学習者が記帳する課題で、答えは利益と損失10 / 胡椒10", () => {
    expect(step.title).toBe("損も同じページへ");
    expect(post().answer).toEqual({
      debit: [{ account: "profit_and_loss", amount: 10 }],
      credit: [{ account: "pepper_voyage", amount: 10 }],
    });
    expect(grade([["profit_and_loss", 10]], [["pepper_voyage", 10]]).correct).toBe(true);
  });

  it("本文は仕訳そのものを書かない", () => {
    expect(step.narrative).not.toContain("Per 利益と損失 // A 胡椒");
    expect(step.narrative).not.toContain("元帳へ写しました");
  });

  it("残っている側と同じ左に胡椒を書くと、残高を移す側を取り違える誤解が付く", () => {
    const r = grade([["pepper_voyage", 10]], [["profit_and_loss", 10]]);
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("closing_side_confused");
    expect(r.feedback).toContain("反対の右に10");
  });

  it.each([
    ["元手へ直接移す", [["owner_capital", 10]], [["pepper_voyage", 10]], "profit_skips_profit_and_loss"],
    ["逆向きのうえ元手へ移す", [["pepper_voyage", 10]], [["owner_capital", 10]], "closing_side_confused"],
    ["右を絹にする", [["profit_and_loss", 10]], [["cloth_venture", 10]], "venture_account_mixed"],
    ["右を現金にする", [["profit_and_loss", 10]], [["cash", 10]], "profit_is_cash"],
    ["左を現金にする", [["cash", 10]], [["pepper_voyage", 10]], "profit_is_cash"],
    ["左をジョヴァンニにする", [["giovanni", 10]], [["pepper_voyage", 10]], "personal_account_wrong_party"],
    ["右をニッコロにする", [["profit_and_loss", 10]], [["niccolo", 10]], "personal_account_wrong_party"],
    ["絹のもうけ30を移す", [["profit_and_loss", 30]], [["pepper_voyage", 30]], "venture_account_mixed"],
  ] as const)("%s と誤解が付く", (_label, debit, credit, misconception) => {
    const r = grade(debit, credit);
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe(misconception);
  });

  it("今年のもうけ20を先取りした仕訳は、誤解を付けずに個別の説明文を出す", () => {
    const r = grade([["profit_and_loss", 20]], [["pepper_voyage", 20]]);
    expect(r.correct).toBe(false);
    expect(r.misconception).toBeUndefined();
    expect(r.feedback).toContain("次のステップ");
  });

  it("貸借不一致以外の誤答パターンは、誤解IDか付けない理由を持つ", () => {
    for (const p of post().wrong_patterns) {
      if ("unbalanced" in p.match) continue;
      expect(Boolean(p.misconception) || Boolean(p.no_misconception)).toBe(true);
    }
  });
});
