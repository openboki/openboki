import { describe, expect, it } from "vitest";
import { unitMap } from "./content";
import { gradePost, type TaskOf } from "./grading";

// Issue #988: ステップ8(利益と損失の残りを元手へ移す)で、口の勘定から利益と損失を通さず直接元手へ移すと、
// 汎用文だけで、ステップ6の同じ形に付く誤解「口のもうけを直接元手へ移す」が付かなかった
const unit = unitMap.get("birth-of-double-entry/venetian-method-and-pacioli")!;
// ステップ7(利益と損失 / 胡椒)もpostになったので(#1072)、貸方が元手のステップ8を選ぶ
const task = unit.steps.find((s) => s.task?.type === "post" && s.task.answer.credit[0].account === "owner_capital")!.task as TaskOf<"post">;

describe("ヴェネツィア式とパチョーリ ステップ8で口の勘定から直接元手へ移す", () => {
  it("絹30 / 元手30は、利益と損失を通さない誤解と、絹のページがすでに0である案内を返す", () => {
    const r = gradePost(task, { debit: [{ account: "cloth_venture", amount: 30 }], credit: [{ account: "owner_capital", amount: 30 }] }, undefined, "history");
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("profit_skips_profit_and_loss");
    expect(r.feedback).toContain("0");
    expect(r.feedback).toContain("20");
  });
  it("元手10 / 胡椒10も同じ誤解を返す", () => {
    const r = gradePost(task, { debit: [{ account: "owner_capital", amount: 10 }], credit: [{ account: "pepper_voyage", amount: 10 }] }, undefined, "history");
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("profit_skips_profit_and_loss");
    expect(r.feedback).toContain("20");
  });
  it("絹30 / 胡椒10・元手20と口の2行をまとめて元手へ移しても同じ誤解を返す", () => {
    const r = gradePost(
      task,
      {
        debit: [{ account: "cloth_venture", amount: 30 }],
        credit: [
          { account: "pepper_voyage", amount: 10 },
          { account: "owner_capital", amount: 20 },
        ],
      },
      undefined,
      "history",
    );
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("profit_skips_profit_and_loss");
  });
  it("正解の利益と損失20 / 元手20は正解のまま", () => {
    expect(gradePost(task, { debit: [{ account: "profit_and_loss", amount: 20 }], credit: [{ account: "owner_capital", amount: 20 }] }).correct).toBe(true);
  });
  it("利益と損失30 / 元手30は従来どおり損を引き忘れた誤解のまま", () => {
    const r = gradePost(task, { debit: [{ account: "profit_and_loss", amount: 30 }], credit: [{ account: "owner_capital", amount: 30 }] });
    expect(r.misconception).toBe("year_profit_ignores_loss");
  });
});
