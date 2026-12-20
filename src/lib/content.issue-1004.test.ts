import { describe, expect, it } from "vitest";
import { type TaskOf, gradePost } from "./grading";
import { accountMap, unitMap } from "./content";

// Issue #1004: 小切手で払うのステップ4の本文が「左は仕入。右は、小切手を振り出したので当座預金です」と
// 仕訳の左右と科目を先に書き、学習者が写すだけで通った。
// 運営者の決定: 単元で最初の記帳(ステップ2)は見本として左右を残し、2つ目以降は本文から左右と科目を外してヒントへ移す
const unit = unitMap.get("cash-and-deposits/checking-account")!;
const entry = (debit: [string, number], credit: [string, number]) => ({
  debit: [{ account: debit[0], amount: debit[1] }],
  credit: [{ account: credit[0], amount: credit[1] }],
});

describe("ステップ2: 当座預金を開く(単元で最初の記帳)", () => {
  it("見本として本文に左右を残す", () => {
    expect(unit.steps[1].narrative).toContain("左に当座預金、右に普通預金です");
  });
});

describe("ステップ4: 仕入も小切手で", () => {
  const step = unit.steps[3];
  const task = step.task as TaskOf<"post">;

  it("本文は何が増えて何が減るかまでで、左右と減らす口座の名前を書かない", () => {
    expect(step.narrative).not.toContain("左は仕入");
    expect(step.narrative).not.toContain("右は、小切手を振り出したので当座預金");
    expect(step.narrative).not.toContain("当座預金");
    expect(step.narrative).toContain("仕入(費用)が増えます");
    expect(step.narrative).toContain("資産が同じだけ減ります");
  });

  it("左右と科目はヒントにある", () => {
    expect(task.hint).toContain("振り出した小切手は当座預金から落ちます");
    expect(task.hint).toContain("左に仕入25,000、右に当座預金25,000");
  });

  it("仕入 / 当座預金 25,000が正解", () => {
    expect(gradePost(task, entry(["purchases", 25000], ["checking_account", 25000]), accountMap).correct).toBe(true);
  });

  it("貸方を現金にすると、本文から移した「現金と書きたくなる」説明と誤解IDが付く", () => {
    const r = gradePost(task, entry(["purchases", 25000], ["cash", 25000]), accountMap);
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("check_is_cash");
    expect(r.feedback).toContain("「現金」と書きたくなりますが");
    expect(r.feedback).toContain("当座預金から引き落とされます");
  });

  it("貸借逆には、出ていく側を左に書く誤解が付く", () => {
    const r = gradePost(task, entry(["checking_account", 25000], ["purchases", 25000]), accountMap);
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("outflow_on_debit");
  });

  it("すべての誤答パターンに、misconceptionかno_misconceptionが付いている(unbalancedを除く)", () => {
    for (const p of task.wrong_patterns) {
      if ("unbalanced" in p.match && p.match.unbalanced) continue;
      expect(Boolean(p.misconception || p.no_misconception), JSON.stringify(p.match)).toBe(true);
    }
  });
});
