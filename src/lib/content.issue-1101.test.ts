import { describe, expect, it } from "vitest";
import { type TaskOf, gradePost } from "./grading";
import { unitMap } from "./content";

// Issue #1101: 「航海の儲けと複式の発見」のステップ7(もうけを元手に移す)の本文が
// 「左に「胡椒(アレクサンドリア航海)30」、右に「元手30」です」と答えを書き、
// 口を閉じる向きの規則(残っている側の反対側に書いて消す)はヒントにしか無かった。
// ステップ4は仕訳帳に初めて書く見本として左右を残す(運営者の方針1)
const unit = () => unitMap.get("birth-of-double-entry/venture-profit-and-double-entry")!;
function step7() {
  const step = unit().steps[6];
  if (step.task.type !== "post") throw new Error("postではない");
  return { narrative: step.narrative, task: step.task as TaskOf<"post"> };
}

describe("ステップ7: もうけを元手に移す(Issue #1101)", () => {
  it("本文は答えの左右と額を書かず、残高と移す先を書く", () => {
    const { narrative: body } = step7();
    expect(body).not.toContain("左に「胡椒(アレクサンドリア航海)30」、右に「元手30」");
    expect(body).not.toMatch(/左に「|右に「/);
    expect(body).toContain("右に30残っています");
    expect(body).toContain("元手");
  });

  it("本文で「残っている側の反対側に書いて消す」規則を教える", () => {
    const { narrative: body } = step7();
    expect(body).toContain("反対側");
  });

  it("左右はヒントに残る", () => {
    const { task } = step7();
    expect(task.hint).toContain("左");
    expect(task.hint).toContain("元手の右");
  });

  it("ステップ4の本文は見本として左右を残す", () => {
    const step4 = unit().steps[3];
    expect(step4.task.type).toBe("post");
    expect(step4.narrative).toContain("左に「ジョヴァンニ60」、右に「胡椒(アレクサンドリア航海)60」");
  });

  it("残っている側と同じ右に胡椒を書くと、移す側を取り違える誤解が付く", () => {
    const { task } = step7();
    const result = gradePost(task, { debit: [{ account: "owner_capital", amount: 30 }], credit: [{ account: "pepper_voyage", amount: 30 }] });
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("closing_side_confused");
    expect(result.feedback).toContain("反対の左");
  });

  it("右に残った30を左に書いて消し、元手の右に書くと正解になる", () => {
    const { task } = step7();
    const result = gradePost(task, { debit: [{ account: "pepper_voyage", amount: 30 }], credit: [{ account: "owner_capital", amount: 30 }] });
    expect(result.correct).toBe(true);
  });
});
