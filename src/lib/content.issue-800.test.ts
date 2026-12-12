import { describe, expect, it } from "vitest";
import { type TaskOf, gradePost } from "./grading";
import { misconceptionMap, unitMap } from "./content";

// Issue #800: 航海の儲けと複式の発見(歴史パスの2単元目)で付く誤解profit_is_cashとclosing_side_confusedの説明に、
// 次の単元で初めて習う「利益と損失」が出ていた。誤解の文はこの単元までに習った語だけで書き、
// ヴェネツィア式とパチョーリで足りない説明はステップのfeedbackで補う
const venture = unitMap.get("birth-of-double-entry/venture-profit-and-double-entry")!;
const pacioli = unitMap.get("birth-of-double-entry/venetian-method-and-pacioli")!;

function postTask(unit: typeof venture, step: number) {
  const t = unit.steps[step].task;
  if (t.type !== "post") throw new Error("postではない");
  return t as TaskOf<"post">;
}

describe("誤解の文は航海の儲けと複式の発見までに習った語だけで書く", () => {
  for (const id of ["profit_is_cash", "closing_side_confused"]) {
    it(`${id}の名前・説明・見方に「利益と損失」が出ない`, () => {
      const mis = misconceptionMap.get(id)!;
      expect(mis.remediation).toBe(venture.id);
      for (const text of [mis.name, mis.description, mis.correct]) {
        expect(text).not.toContain("利益と損失");
      }
    });
  }
});

describe("航海の儲けと複式の発見 ステップ7: もうけを元手に移す", () => {
  const task = postTask(venture, 6);

  it("借方を現金にすると、もうけは現金に書く誤解が付く", () => {
    const r = gradePost(task, {
      debit: [{ account: "cash", amount: 30 }],
      credit: [{ account: "owner_capital", amount: 30 }],
    }, undefined, "history");
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("profit_is_cash");
    expect(r.feedback).not.toContain("利益と損失");
  });

  it("貸借を逆にすると、残高を移す側を取り違える誤解が付く", () => {
    const r = gradePost(task, {
      debit: [{ account: "owner_capital", amount: 30 }],
      credit: [{ account: "pepper_voyage", amount: 30 }],
    }, undefined, "history");
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("closing_side_confused");
    expect(r.feedback).not.toContain("利益と損失");
  });
});

describe("ヴェネツィア式とパチョーリ ステップ6: 利益と損失のページ", () => {
  // 誤解の文から「利益と損失」を外した分は、この単元のfeedbackが集める先を説明する
  const task = postTask(pacioli, 5);

  it("借方・貸方どちらを現金にしても、feedbackが利益と損失のページに集めると説明する", () => {
    for (const entry of [
      { debit: [{ account: "cash", amount: 30 }], credit: [{ account: "profit_and_loss", amount: 30 }] },
      { debit: [{ account: "cloth_venture", amount: 30 }], credit: [{ account: "cash", amount: 30 }] },
    ]) {
      const r = gradePost(task, entry, undefined, "history");
      expect(r.misconception).toBe("profit_is_cash");
      expect(r.feedback).toContain("利益と損失");
    }
  });
});
