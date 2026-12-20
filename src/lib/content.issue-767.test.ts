import { describe, expect, it } from "vitest";
import { type TaskOf, gradeCalc, gradePost } from "./grading";
import { misconceptionMap, unitMap } from "./content";

// Issue #767: ヴェネツィア式とパチョーリで、利益と損失の左(損)を右(もうけ)に足したり、
// 損だけを移したりした誤答に誤解が付かず、汎用文だけが出ていた
const unit = unitMap.get("birth-of-double-entry/venetian-method-and-pacioli")!;

function task<T extends "post" | "calc">(step: number, type: T) {
  const t = unit.steps[step].task;
  if (t.type !== type) throw new Error(`${type}ではない`);
  return t as TaskOf<T>;
}

const close = (amount: number) =>
  gradePost(task(7, "post"), {
    debit: [{ account: "profit_and_loss", amount }],
    credit: [{ account: "owner_capital", amount }],
  }, undefined, "history");

describe("ステップ8: 帳簿を閉じる", () => {
  it("右30に左10を足した40に、損を引かずに今年のもうけとする誤解が付く", () => {
    const r = close(40);
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("year_profit_ignores_loss");
    expect(r.feedback).toContain("40");
    expect(r.feedback).toContain("20");
  });

  it("損だけの10を移すと、同じ誤解が付き、右から左を引いた残り20を示す", () => {
    const r = close(10);
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("year_profit_ignores_loss");
    expect(r.feedback).toContain("10");
    expect(r.feedback).toContain("20");
  });

  it("30と40と10の説明は、誤答ごとに書き分けてある", () => {
    const feedbacks = [30, 40, 10].map((a) => close(a).feedback);
    expect(new Set(feedbacks).size).toBe(3);
  });

  it("40を現金から移すと、金額の誤解ではなく現金の誤解が付く", () => {
    const r = gradePost(task(7, "post"), {
      debit: [{ account: "cash", amount: 40 }],
      credit: [{ account: "owner_capital", amount: 40 }],
    }, undefined, "history");
    expect(r.misconception).toBe("profit_is_cash");
  });
});

describe("ステップ5: 絹の口のもうけ", () => {
  // 20は損を正しく引いているので、損を引かない誤解は付けず個別の説明文だけを出す(Issue #1012)
  it("胡椒の損を引いた20を答えると、誤解は付かず、口のもうけ30を示す説明文が出る", () => {
    const r = gradeCalc(task(4, "calc"), 20);
    expect(r.correct).toBe(false);
    expect(r.misconception).toBeUndefined();
    expect(r.feedback).toContain("30");
  });
});

it("誤解の説明は、損を引かない誤りだけでなく足す誤りも含む", () => {
  const m = misconceptionMap.get("year_profit_ignores_loss")!;
  expect(m.name).toBe("損を引かずに今年のもうけ");
  expect(m.description).toContain("足");
  expect(m.remediation).toBe(unit.id);
});
