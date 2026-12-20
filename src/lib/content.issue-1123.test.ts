import { describe, expect, it } from "vitest";
import { type TaskOf, gradePost } from "./grading";
import { unitMap } from "./content";

// Issue #1123: 「減価償却とは何か」ステップ5・8で、総称の減価償却累計額を左、減価償却費を右に書くと
// 「左右を入れ替えてみましょう」だけが出て、入れ替えても総称のまま不正解になっていた。
// 定額法のステップ7(#796)と同じく「累計額はどの資産の分でもよい」の誤解を付け、科目と向きの両方に触れる
const unit = unitMap.get("depreciation/what-is-depreciation")!;

function post(index: number) {
  const task = unit.steps[index].task;
  if (task.type !== "post") throw new Error("postではない");
  return task as TaskOf<"post">;
}

const reversed = (account: string) => ({ debit: [{ account, amount: 100000 }], credit: [{ account: "depreciation_expense", amount: 100000 }] });

describe.each([
  ["ステップ5", 4],
  ["ステップ8", 7],
])("%s 累計額の科目を取り違えたうえ貸借逆にした仕訳", (_, index) => {
  it("総称の減価償却累計額なら、資産ごとに分ける誤解を付け、科目と向きの両方に触れる", () => {
    const r = gradePost(post(index), reversed("accumulated_depreciation"));
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("accumulated_depreciation_any_asset");
    expect(r.feedback).toContain("備品減価償却累計額");
    expect(r.feedback).toContain("左");
  });

  it.each(["accumulated_depreciation_vehicle", "accumulated_depreciation_building"])("%s なら、同じ誤解を付けて向きの誤りにも触れる", (account) => {
    const r = gradePost(post(index), reversed(account));
    expect(r.misconception).toBe("accumulated_depreciation_any_asset");
    expect(r.feedback).toContain("備品減価償却累計額");
    expect(r.feedback).toContain("借方と貸方が逆です");
  });
});
