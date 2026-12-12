import { describe, expect, it } from "vitest";
import { unitMap } from "./content";
import { type TaskOf, gradePost } from "./grading";

// Issue #765: 「ヴェネツィア式とパチョーリ」ステップ6で、貸借を逆にしたうえ元手へ直接移す形(元手30 / 絹30)が
// swapped(正解の科目組の逆)にもcredit: owner_capitalにも当たらず、汎用文だけが出ていた
const UNIT = "birth-of-double-entry/venetian-method-and-pacioli";

function task(step: number) {
  const t = unitMap.get(UNIT)!.steps[step - 1].task;
  if (t.type !== "post") throw new Error("postではない");
  return t as TaskOf<"post">;
}

function entry(debit: string, credit: string, amount: number) {
  return { debit: [{ account: debit, amount }], credit: [{ account: credit, amount }] };
}

describe("ヴェネツィア式とパチョーリ ステップ6", () => {
  it("元手30 / 絹30は、残っている側と同じ側に書く誤解になり、左に書くことと利益と損失を通すことの両方に触れる", () => {
    const result = gradePost(task(6), entry("owner_capital", "cloth_venture", 30));
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("closing_side_confused");
    expect(result.feedback).toContain("左");
    expect(result.feedback).toContain("利益と損失");
  });

  it("利益と損失30 / 絹30の貸借逆は、従来どおり閉じる側の誤解になる", () => {
    const result = gradePost(task(6), entry("profit_and_loss", "cloth_venture", 30));
    expect(result.misconception).toBe("closing_side_confused");
    expect(result.feedback).toContain("絹のページは右に30残っています");
  });

  it("絹30 / 元手30は、従来どおり利益と損失を飛ばす誤解になる", () => {
    const result = gradePost(task(6), entry("cloth_venture", "owner_capital", 30));
    expect(result.misconception).toBe("profit_skips_profit_and_loss");
  });

  // #705で足した現金の形も同じファイルで固定する
  it.each([
    ["cash", "profit_and_loss"],
    ["cloth_venture", "cash"],
  ])("%s / %sは、もうけは現金に書くの誤解になる", (debit, credit) => {
    expect(gradePost(task(6), entry(debit, credit, 30)).misconception).toBe("profit_is_cash");
  });
});

it("ステップ8で現金20 / 元手20は、もうけは現金に書くの誤解になる", () => {
  expect(gradePost(task(8), entry("cash", "owner_capital", 20)).misconception).toBe("profit_is_cash");
});
