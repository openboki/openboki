import { describe, expect, it } from "vitest";
import { unitMap } from "./content";
import { type TaskOf, gradePost } from "./grading";

// Issue #741: 「ヴェネツィア式とパチョーリ」ステップ6で絹の口のもうけを胡椒の口へ移す(貸方を胡椒にする)と、
// venture_account_mixedが借方の胡椒にしか当たっておらず汎用文だけが出ていた
function task() {
  const t = unitMap.get("birth-of-double-entry/venetian-method-and-pacioli")!.steps[5].task;
  if (t.type !== "post") throw new Error("postではない");
  return t as TaskOf<"post">;
}

function entry(debit: string, credit: string, amount: number) {
  return { debit: [{ account: debit, amount }], credit: [{ account: credit, amount }] };
}

describe("ヴェネツィア式とパチョーリ ステップ6", () => {
  it("貸方を胡椒にすると、航海の口を取り違える誤解と、集める先が利益と損失だという説明を返す", () => {
    const result = gradePost(task(), entry("cloth_venture", "pepper_voyage", 30));
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("venture_account_mixed");
    expect(result.feedback).toContain("利益と損失");
    expect(result.feedback).toContain("胡椒");
  });

  it("借方を胡椒にした誤答は、従来どおり同じ誤解になる(#613)", () => {
    const result = gradePost(task(), entry("pepper_voyage", "profit_and_loss", 30));
    expect(result.misconception).toBe("venture_account_mixed");
  });

  it("貸借逆は、従来どおり閉じる側の誤解になる", () => {
    const result = gradePost(task(), entry("profit_and_loss", "cloth_venture", 30));
    expect(result.misconception).toBe("closing_side_confused");
  });

  it("貸方の元手・現金は、従来どおりそれぞれの誤解になる", () => {
    expect(gradePost(task(), entry("cloth_venture", "owner_capital", 30)).misconception).toBe("profit_skips_profit_and_loss");
    expect(gradePost(task(), entry("cloth_venture", "cash", 30)).misconception).toBe("profit_is_cash");
  });

  it("金額の誤答は、新しいパターンに覆い隠されない", () => {
    expect(gradePost(task(), entry("cloth_venture", "profit_and_loss", 130)).misconception).toBe("venture_sales_as_profit");
    expect(gradePost(task(), entry("cloth_venture", "profit_and_loss", 100)).misconception).toBe("venture_cost_as_profit");
  });
});
