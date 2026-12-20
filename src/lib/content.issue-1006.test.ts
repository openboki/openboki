import { describe, expect, it } from "vitest";
import { type TaskOf, gradePost } from "./grading";
import { accountMap, unitMap } from "./content";

// Issue #1006: 細かい支払いを任せるのステップ4の本文が「左に通信費・消耗品費・旅費交通費を1行ずつ、右に小口現金12,500です」と
// 仕訳の左右と科目と金額を先に書き、学習者が写すだけで通った。
// 運営者の決定(案2): 単元で最初の記帳(ステップ2)は見本として左右を残し、ステップ4は本文から左右と金額を外してヒントへ移す
const unit = unitMap.get("cash-and-deposits/petty-cash")!;
const line = (account: string, amount: number) => ({ account, amount });

describe("ステップ2: 小口現金を渡す(単元で最初の記帳)", () => {
  it("見本として本文に左右を残す", () => {
    expect(unit.steps[1].narrative).toContain("右は小切手なので当座預金です");
  });
});

describe("ステップ4: 週末の報告", () => {
  const step = unit.steps[3];
  const task = step.task as TaskOf<"post">;

  it("本文は何が増えて何が減るかまでで、左右の並べ方と金額を書かない", () => {
    expect(step.narrative).not.toContain("左に");
    expect(step.narrative).not.toContain("右に小口現金");
    expect(step.narrative).not.toContain("1行ずつ");
    expect(step.narrative).toContain("費用の科目を分けて記録します");
    expect(step.narrative).toContain("3つの費用が増え");
  });

  it("左右と金額はヒントにあり、報告で減るのが小口現金である理由も添える", () => {
    expect(task.hint).toContain("当座預金はまだ動いていません");
    expect(task.hint).toContain("右に小口現金12,500");
    expect(task.hint).toContain("「行を追加」");
  });

  it("通信費4,000・消耗品費6,500・旅費交通費2,000 / 小口現金12,500が正解", () => {
    const entry = {
      debit: [line("communication_expense", 4000), line("supplies_expense", 6500), line("travel_expense", 2000)],
      credit: [line("petty_cash", 12500)],
    };
    expect(gradePost(task, entry, accountMap).correct).toBe(true);
  });

  it("貸方を当座預金にすると、報告と補給の取り違えの誤解IDが付く", () => {
    const entry = {
      debit: [line("communication_expense", 4000), line("supplies_expense", 6500), line("travel_expense", 2000)],
      credit: [line("checking_account", 12500)],
    };
    const r = gradePost(task, entry, accountMap);
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("petty_report_as_replenishment");
    expect(r.feedback).toContain("まず小口現金を減らします");
  });

  it("貸借逆には、出ていく側を左に書く誤解が付く", () => {
    const entry = {
      debit: [line("petty_cash", 12500)],
      credit: [line("communication_expense", 4000), line("supplies_expense", 6500), line("travel_expense", 2000)],
    };
    const r = gradePost(task, entry, accountMap);
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("outflow_on_debit");
  });

  it("すべての誤答パターンに、misconceptionかno_misconceptionが付いている(金額だけのunbalancedを除く)", () => {
    for (const p of task.wrong_patterns) {
      if ("unbalanced" in p.match && p.match.unbalanced && !("debit" in p.match)) continue;
      expect(Boolean(p.misconception || p.no_misconception), JSON.stringify(p.match)).toBe(true);
    }
  });
});
