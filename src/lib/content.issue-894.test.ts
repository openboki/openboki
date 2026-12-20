import { describe, expect, it } from "vitest";
import { unitMap } from "./content";
import { gradePost } from "./grading";

// Issue #894: 累計額を消す行を減価償却費と書くと、ステップ3は金額を見ない減価償却費のパターンが
// 「差50,000は固定資産売却損で記録します」と書き済みの売却損を言い、ステップ5は汎用文だけが出ていた。
// 累計額の金額を減価償却費と書いた形は、累計額を消すことと費用を計上することの違いを言う個別文にする
const postTask = (prefix: string) => {
  const t = unitMap
    .get("depreciation/sale-of-fixed-assets")!
    .steps.map((s) => s.task)
    .find((t) => t.type === "post" && t.transaction.startsWith(prefix));
  if (t?.type !== "post") throw new Error(`${prefix}のpostが見つからない`);
  return t;
};

describe("固定資産の売却(Issue #894)", () => {
  it("ステップ3: 累計額300,000の代わりに減価償却費を書くと、売却損を書けとは言わず累計額を消す行の違いを言う", () => {
    const task = postTask("4月1日、軽バン");
    const result = gradePost(task, {
      debit: [
        { account: "cash", amount: 850000 },
        { account: "depreciation_expense", amount: 300000 },
        { account: "loss_on_sale_of_fixed_assets", amount: 50000 },
      ],
      credit: [{ account: "vehicle", amount: 1200000 }],
    });
    expect(result.correct).toBe(false);
    expect(result.misconception).toBeUndefined();
    expect(result.feedback).not.toContain("固定資産売却損という別の費用で記録します");
    expect(result.feedback).toContain("車両運搬具減価償却累計額");
    expect(result.feedback).toContain("300,000");
  });

  it("ステップ3: 差額50,000を減価償却費にした形は、従来どおり「売却の差額を減価償却費にする」のまま", () => {
    const task = postTask("4月1日、軽バン");
    const result = gradePost(task, {
      debit: [
        { account: "cash", amount: 850000 },
        { account: "accumulated_depreciation_vehicle", amount: 300000 },
        { account: "depreciation_expense", amount: 50000 },
      ],
      credit: [{ account: "vehicle", amount: 1200000 }],
    });
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("sale_difference_as_depreciation");
  });

  it("ステップ5: 累計額150,000の代わりに減価償却費を書くと、汎用文ではなく累計額を消す行の違いを言う", () => {
    const task = postTask("4月1日、コーヒーマシン");
    const result = gradePost(task, {
      debit: [
        { account: "accounts_receivable_other", amount: 480000 },
        { account: "depreciation_expense", amount: 150000 },
      ],
      credit: [
        { account: "equipment", amount: 600000 },
        { account: "gain_on_sale_of_fixed_assets", amount: 30000 },
      ],
    });
    expect(result.correct).toBe(false);
    expect(result.misconception).toBeUndefined();
    expect(result.feedback).toContain("備品減価償却累計額");
    expect(result.feedback).toContain("150,000");
  });
});
