import { describe, expect, it } from "vitest";
import { unitMap } from "./content";
import { type TaskOf, gradePost } from "./grading";

// Issue #705: もうけを元手(または利益と損失)へ移すとき借方を現金にすると、profit_is_cashが貸方の現金にしか当たっておらず
// 汎用文だけが出ていた。「航海の儲けと複式の発見」ステップ7と「ヴェネツィア式とパチョーリ」ステップ6・8
function task(unit: string, step: number) {
  const t = unitMap.get(unit)!.steps[step - 1].task;
  if (t.type !== "post") throw new Error("postではない");
  return t as TaskOf<"post">;
}

function entry(debit: string, credit: string, amount: number) {
  return { debit: [{ account: debit, amount }], credit: [{ account: credit, amount }] };
}

describe.each([
  { unit: "birth-of-double-entry/venture-profit-and-double-entry", step: 7, credit: "owner_capital", amount: 30, page: "胡椒(アレクサンドリア航海)" },
  { unit: "birth-of-double-entry/venetian-method-and-pacioli", step: 6, credit: "profit_and_loss", amount: 30, page: "絹(フランドル航海)" },
  { unit: "birth-of-double-entry/venetian-method-and-pacioli", step: 8, credit: "owner_capital", amount: 20, page: "利益と損失" },
])("$unit ステップ$step", ({ unit, step, credit, amount, page }) => {
  it("借方を現金にすると、もうけは現金に書くの誤解と、左に書くページの説明を返す", () => {
    const result = gradePost(task(unit, step), entry("cash", credit, amount));
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("profit_is_cash");
    expect(result.feedback).toContain("現金");
    expect(result.feedback).toContain(page);
  });

  it("貸方を現金にした誤答は、従来どおり同じ誤解になる", () => {
    const answer = task(unit, step).answer;
    const result = gradePost(task(unit, step), entry(answer.debit[0].account, "cash", amount));
    expect(result.misconception).toBe("profit_is_cash");
  });

  it("貸借逆は、従来どおり閉じる側の誤解になる", () => {
    const answer = task(unit, step).answer;
    const result = gradePost(task(unit, step), entry(answer.credit[0].account, answer.debit[0].account, amount));
    expect(result.misconception).toBe("closing_side_confused");
  });
});

// ステップ7の金額の誤答は、新しいパターンに覆い隠されない
it("航海の儲けと複式の発見 ステップ7で胡椒180 / 元手180は、従来どおり売った額をもうけとする誤解になる", () => {
  const result = gradePost(task("birth-of-double-entry/venture-profit-and-double-entry", 7), entry("pepper_voyage", "owner_capital", 180));
  expect(result.misconception).toBe("venture_sales_as_profit");
});
