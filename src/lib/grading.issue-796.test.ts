import { describe, expect, it } from "vitest";
import { unitMap } from "./content";
import { type TaskOf, gradePost } from "./grading";

// Issue #796: 「定額法」ステップ7「マシンの分も記帳する」で、累計額の科目を取り違えたうえ貸借逆にした仕訳に
// 誤解が付かない(車両運搬具減価償却累計額)か、向きだけを直させて入れ替えてもまだ不正解になる(総称の減価償却累計額)
function task() {
  const t = unitMap.get("depreciation/straight-line")!.steps[6].task;
  if (t.type !== "post") throw new Error("postではない");
  return t as TaskOf<"post">;
}

function entry(debit: string, credit: string, amount = 50000) {
  return { debit: [{ account: debit, amount }], credit: [{ account: credit, amount }] };
}

describe.each([
  { label: "車両運搬具減価償却累計額", account: "accumulated_depreciation_vehicle" },
  { label: "建物減価償却累計額", account: "accumulated_depreciation_building" },
  { label: "総称の減価償却累計額", account: "accumulated_depreciation" },
])("左が$label、右が減価償却費", ({ account }) => {
  it("累計額を資産ごとに分ける誤解が付き、科目と向きの両方に触れる", () => {
    const result = gradePost(task(), entry(account, "depreciation_expense"));
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("accumulated_depreciation_any_asset");
    expect(result.feedback).toContain("備品減価償却累計額");
    expect(result.feedback).toContain("左");
  });
});

it("正解の科目のまま貸借を逆にした仕訳は、評価勘定の向きの誤解になる(Issue #710)", () => {
  const result = gradePost(task(), entry("accumulated_depreciation_equipment", "depreciation_expense"));
  expect(result.misconception).toBe("contra_increase_as_asset_increase");
});

it("右だけが車両運搬具減価償却累計額なら、従来どおり科目の説明だけを返す", () => {
  const result = gradePost(task(), entry("depreciation_expense", "accumulated_depreciation_vehicle"));
  expect(result.misconception).toBe("accumulated_depreciation_any_asset");
  expect(result.feedback).toContain("軽バンの価値の減りを積む科目");
});
