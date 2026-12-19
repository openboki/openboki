import { describe, expect, it } from "vitest";
import { unitMap } from "./content";

// Issue #1070: 左に総称の減価償却累計額を書いたときの説明が「帳簿の科目ではありません」と言い、
// 右に総称を書いたときの説明や本文の「帳簿では科目名ごとに別の勘定になる」と食い違っていた。
// 総称の位置づけは本文に合わせ、単元の中で1つにそろえる
describe("減価償却とは何か: 左に総称の減価償却累計額を書いたときの説明", () => {
  const unit = unitMap.get("depreciation/what-is-depreciation")!;

  // 左が総称の累計額、右が備品減価償却累計額のパターン(ステップ5と8にある)
  const feedbacks = unit.steps.flatMap((step) => {
    if (!step.task || step.task.type !== "post") return [];
    return step.task.wrong_patterns
      .filter((p) => {
        const match = p.match as { debit?: { account: string }[]; credit?: { account: string }[] };
        return (
          match.debit?.[0]?.account === "accumulated_depreciation" &&
          match.credit?.[0]?.account === "accumulated_depreciation_equipment"
        );
      })
      .map((p) => ({ title: step.title, feedback: p.feedback }));
  });

  it("ステップ5と8の両方にパターンがある", () => {
    expect(feedbacks.map((f) => f.title)).toEqual(["減価償却を記帳する", "2年目の決算"]);
  });

  it("総称を「帳簿の科目ではない」とは言わず、本文と同じく別の勘定になると説明する", () => {
    for (const { feedback } of feedbacks) {
      expect(feedback).not.toContain("帳簿の科目ではありません");
      expect(feedback).toContain("帳簿では科目名ごとに別の勘定になる");
      expect(feedback).toContain("左には減価償却費100,000");
    }
  });
});
