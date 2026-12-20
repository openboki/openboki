import { describe, expect, it } from "vitest";
import { unitMap } from "./content";
import { type TaskOf, gradePost } from "./grading";

// Issue #696: 「減価償却とは何か」ステップ5・8で左を総称の減価償却累計額、右を備品減価償却累計額にすると、
// 左の総称を拾うパターンが「右が減価償却費」との組しか無く、汎用文と比較表だけが出ていた
function task(step: number) {
  const t = unitMap.get("depreciation/what-is-depreciation")!.steps[step - 1].task;
  if (t.type !== "post") throw new Error("postではない");
  return t as TaskOf<"post">;
}

function entry(debit: string, credit: string) {
  return { debit: [{ account: debit, amount: 100000 }], credit: [{ account: credit, amount: 100000 }] };
}

describe.each([{ step: 5 }, { step: 8 }])("ステップ$step", ({ step }) => {
  it("左が総称の減価償却累計額、右が備品減価償却累計額なら、総称の誤解と左に減価償却費を書く説明を返す", () => {
    const result = gradePost(task(step), entry("accumulated_depreciation", "accumulated_depreciation_equipment"));
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("accumulated_depreciation_any_asset");
    expect(result.feedback).toContain("総称");
    expect(result.feedback).toContain("左には減価償却費100,000");
  });

  // Issue #710では向きの誤解にしていたが、入れ替えても総称のまま不正解になるので、科目の誤解を付けて向きにも触れる(Issue #1123)
  it("左が総称、右が減価償却費の貸借逆は、総称の誤解になり向きにも触れる", () => {
    const result = gradePost(task(step), entry("accumulated_depreciation", "depreciation_expense"));
    expect(result.misconception).toBe("accumulated_depreciation_any_asset");
    expect(result.feedback).toContain("備品減価償却累計額に積");
    expect(result.feedback).toContain("左に書きます");
  });

  it("右だけが総称なら、従来どおり右を備品減価償却累計額にする説明になる", () => {
    const result = gradePost(task(step), entry("depreciation_expense", "accumulated_depreciation"));
    expect(result.misconception).toBe("accumulated_depreciation_any_asset");
    expect(result.feedback).toContain("備品減価償却累計額に積");
  });

  // 新しいパターンが右側を見ずに後ろのパターンを覆い隠さないこと(レビュー指摘)
  it("左が総称で右が現金なら、従来どおり現金は動かないの誤解になる", () => {
    const result = gradePost(task(step), entry("accumulated_depreciation", "cash"));
    expect(result.misconception).toBe("depreciation_as_cash_outflow");
  });

  it("左が総称で右が備品なら、従来どおり直接法の誤解になる", () => {
    const result = gradePost(task(step), entry("accumulated_depreciation", "equipment"));
    expect(result.misconception).toBe("direct_writeoff_vs_contra");
  });

  it("左右とも総称なら、従来どおり右を備品減価償却累計額にする説明になる", () => {
    const result = gradePost(task(step), entry("accumulated_depreciation", "accumulated_depreciation"));
    expect(result.misconception).toBe("accumulated_depreciation_any_asset");
    expect(result.feedback).toContain("備品減価償却累計額に積");
    expect(result.feedback).not.toContain("右の備品減価償却累計額はそのまま");
  });
});
