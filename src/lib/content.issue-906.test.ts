import { describe, expect, it } from "vitest";
import { type TaskOf, gradePost } from "./grading";
import { accountMap, unitMap } from "./content";

// Issue #906: 返品と運賃の最後の課題(ステップ7)が、前の単元で仕分け済みの3科目と本文が「費用」と言った発送費の箱分けで、
// 返品の逆仕訳も運賃の行き先も確かめずに終わっていた。返品と運賃が混ざった新しい取引の記帳に置き換える
const unit = unitMap.get("merchandise/returns-and-costs")!;
const step = unit.steps[6];

describe("返品と運賃 ステップ7", () => {
  it("最後の課題は箱分けではなく、返品と運賃が混ざった記帳", () => {
    expect(step.task.type).toBe("post");
    expect(step.narrative).not.toContain("権利は資産、義務は負債です");
    expect(step.narrative).not.toContain("5つの箱");
    expect(step.narrative).toContain("[[returns|返品]]");
  });

  const task = () => step.task as TaskOf<"post">;

  it("運賃を仕入に含め、返した分だけ買掛金と仕入を減らす仕訳が通る", () => {
    const r = gradePost(
      task(),
      {
        debit: [
          { account: "purchases", amount: 20800 },
          { account: "accounts_payable", amount: 4000 },
        ],
        credit: [
          { account: "accounts_payable", amount: 20000 },
          { account: "cash", amount: 800 },
          { account: "purchases", amount: 4000 },
        ],
      },
      accountMap,
    );
    expect(r.correct).toBe(true);
  });

  it("仕入と買掛金を差し引きして1行ずつにまとめた形も通る", () => {
    const r = gradePost(
      task(),
      {
        debit: [{ account: "purchases", amount: 16800 }],
        credit: [
          { account: "accounts_payable", amount: 16000 },
          { account: "cash", amount: 800 },
        ],
      },
      accountMap,
    );
    expect(r.correct).toBe(true);
  });

  it("仕入れの運賃を発送費にすると、仕入の運賃を別の費用にする誤解が付く", () => {
    const r = gradePost(
      task(),
      {
        debit: [
          { account: "purchases", amount: 20000 },
          { account: "shipping_expense", amount: 800 },
          { account: "accounts_payable", amount: 4000 },
        ],
        credit: [
          { account: "accounts_payable", amount: 20000 },
          { account: "cash", amount: 800 },
          { account: "purchases", amount: 4000 },
        ],
      },
      accountMap,
    );
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("incidental_cost_separate");
  });

  it("返した分を仕入に足すと、返品を新しい取引として記録する誤解が付く", () => {
    const r = gradePost(
      task(),
      {
        debit: [{ account: "purchases", amount: 24800 }],
        credit: [
          { account: "accounts_payable", amount: 24000 },
          { account: "cash", amount: 800 },
        ],
      },
      accountMap,
    );
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("return_as_new_transaction");
  });

  it("返品で運賃まで戻すと、元の仕訳を丸ごと逆にする誤解が付く", () => {
    const r = gradePost(
      task(),
      {
        debit: [
          { account: "purchases", amount: 20800 },
          { account: "accounts_payable", amount: 4000 },
          { account: "cash", amount: 160 },
        ],
        credit: [
          { account: "accounts_payable", amount: 20000 },
          { account: "cash", amount: 800 },
          { account: "purchases", amount: 4160 },
        ],
      },
      accountMap,
    );
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("return_reverses_whole_entry");
  });

  it("誤答パターンは誤解IDか理由付きのno_misconceptionを持つ(unbalancedを除く)", () => {
    for (const p of task().wrong_patterns) {
      if (p.match.unbalanced) continue;
      expect(Boolean(p.misconception) || Boolean(p.no_misconception), JSON.stringify(p.match)).toBe(true);
    }
  });
});
