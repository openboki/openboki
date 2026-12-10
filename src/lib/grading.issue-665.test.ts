import { describe, expect, it } from "vitest";
import { unitMap } from "./content";
import { gradePost } from "./grading";

// Issue #665: 「航海の儲けと複式の発見」ステップ4(ジョヴァンニに胡椒を掛けで売る)で、
// 借方をマッテオにする・貸方をワインの口にすると、定義済みの誤解があるのに汎用文だけが出て誤解IDが空だった
describe("航海の儲けと複式の発見 ステップ4の相手違い・口違い(Issue #665)", () => {
  const unit = unitMap.get("birth-of-double-entry/venture-profit-and-double-entry")!;
  const task = unit.steps[3].task;
  if (task?.type !== "post") throw new Error("ステップ4がpostではない");

  it("借方をマッテオにするとpersonal_account_wrong_party", () => {
    const result = gradePost(task, {
      debit: [{ account: "matteo", amount: 60 }],
      credit: [{ account: "pepper_voyage", amount: 60 }],
    });
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("personal_account_wrong_party");
    expect(result.feedback).not.toContain("どのページに書くかを見直しましょう");
  });

  it("貸方をワイン(クレタ航海)にするとventure_account_mixed", () => {
    const result = gradePost(task, {
      debit: [{ account: "giovanni", amount: 60 }],
      credit: [{ account: "wine_voyage", amount: 60 }],
    });
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("venture_account_mixed");
    expect(result.feedback).not.toContain("どのページに書くかを見直しましょう");
  });

  it("既存の判定(貸借逆・借方現金)は先に残る", () => {
    expect(
      gradePost(task, {
        debit: [{ account: "pepper_voyage", amount: 60 }],
        credit: [{ account: "giovanni", amount: 60 }],
      }).misconception,
    ).toBe("personal_account_by_cash_direction");
    expect(
      gradePost(task, {
        debit: [{ account: "cash", amount: 60 }],
        credit: [{ account: "pepper_voyage", amount: 60 }],
      }).misconception,
    ).toBe("credit_sale_as_cash_receipt");
  });
});
