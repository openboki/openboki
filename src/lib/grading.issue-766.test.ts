import { describe, expect, it } from "vitest";
import { gradePost } from "./grading";
import { units } from "#content";

// 「ヴェネツィア式とパチョーリ」ステップ6で、貸方が元手なら借方が何でも「先祖のやり方ならそれで合っています」が出た(Issue #766)
const unit = units.find((u) => u.id === "birth-of-double-entry/venetian-method-and-pacioli")!;
const task = unit.steps[5].task;
if (task?.type !== "post") throw new Error("ステップ6はpostのはず");
const ANCESTOR = "先祖のやり方ならそれで合っています";

describe("絹の口のもうけを元手へ移す形(Issue #766)", () => {
  it("絹30 / 元手30にだけ「先祖のやり方なら合っている」が出る", () => {
    const r = gradePost(task, { debit: [{ account: "cloth_venture", amount: 30 }], credit: [{ account: "owner_capital", amount: 30 }] });
    expect(r.misconception).toBe("profit_skips_profit_and_loss");
    expect(r.feedback).toContain(ANCESTOR);
  });

  it("現金30 / 元手30は現金が動いていないことを言い、「合っています」と言わない", () => {
    const r = gradePost(task, { debit: [{ account: "cash", amount: 30 }], credit: [{ account: "owner_capital", amount: 30 }] });
    expect(r.misconception).toBe("profit_is_cash");
    expect(r.feedback).not.toContain(ANCESTOR);
    expect(r.feedback).toContain("現金は動いていません");
  });

  it("胡椒30 / 元手30は口の取り違えを言い、「合っています」と言わない", () => {
    const r = gradePost(task, { debit: [{ account: "pepper_voyage", amount: 30 }], credit: [{ account: "owner_capital", amount: 30 }] });
    expect(r.misconception).toBe("venture_account_mixed");
    expect(r.feedback).not.toContain(ANCESTOR);
  });

  it("絹130 / 元手130は売れた額の説明になり、「合っています」と言わない", () => {
    const r = gradePost(task, { debit: [{ account: "cloth_venture", amount: 130 }], credit: [{ account: "owner_capital", amount: 130 }] });
    expect(r.misconception).toBe("venture_sales_as_profit");
    expect(r.feedback).not.toContain(ANCESTOR);
  });
});
