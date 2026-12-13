import { describe, expect, it } from "vitest";
import { type TaskOf, gradePost } from "./grading";
import { unitMap } from "./content";

// Issue #899: ヴェネツィア式とパチョーリ ステップ6で、絹30を正しく左に書いたうえに胡椒の口を足した答えが、
// 絹の代わりに胡椒を書いた誤答向けの「左に30を書くのは胡椒ではなく絹のページです」に当たっていた
const unit = unitMap.get("birth-of-double-entry/venetian-method-and-pacioli")!;
const task = unit.steps[5].task as TaskOf<"post">;
const grade = (entry: Parameters<typeof gradePost>[1]) => gradePost(task, entry, undefined, "history");

describe("ステップ6: 利益と損失のページ", () => {
  it("絹30と胡椒10を左に並べて利益と損失40へ移すと、絹の行は合っていると言い、胡椒の損を左に足した誤りを説明する", () => {
    const r = grade({
      debit: [
        { account: "cloth_venture", amount: 30 },
        { account: "pepper_voyage", amount: 10 },
      ],
      credit: [{ account: "profit_and_loss", amount: 40 }],
    });
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("closing_side_confused");
    expect(r.feedback).not.toContain("胡椒ではなく絹のページ");
    expect(r.feedback).toContain("絹の30");
    expect(r.feedback).toContain("次のステップ");
  });

  it("胡椒の損の振替まで1本にまとめた仕訳には、ここでは絹の30だけを移すと言い、右に30を書けとは言わない", () => {
    const r = grade({
      debit: [
        { account: "cloth_venture", amount: 30 },
        { account: "profit_and_loss", amount: 10 },
      ],
      credit: [
        { account: "profit_and_loss", amount: 30 },
        { account: "pepper_voyage", amount: 10 },
      ],
    });
    expect(r.correct).toBe(false);
    expect(r.feedback).not.toContain("右に30と書きます");
    expect(r.feedback).toContain("次のステップ");
  });

  it("絹の代わりに胡椒を左に書いた誤答には、これまでどおり口の取り違えの説明が出る", () => {
    const r = grade({
      debit: [{ account: "pepper_voyage", amount: 30 }],
      credit: [{ account: "profit_and_loss", amount: 30 }],
    });
    expect(r.misconception).toBe("venture_account_mixed");
    expect(r.feedback).toContain("胡椒ではなく絹のページ");
  });
});
