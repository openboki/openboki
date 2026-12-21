import { describe, expect, it } from "vitest";
import { unitMap } from "./content";

// Issue #1197: 口のもうけのcalcで左右を足した330(絹は230、20)と答えると、
// 誤答の説明が「右180から左150を引いた30です」と正解の30を言い切っていた。
// 答えは「答えを見る」で見せるので、誤答の説明には正解の額を書かない
describe("口のもうけのcalcの誤答の説明", () => {
  const targets = [
    ["birth-of-double-entry/venture-profit-and-double-entry", "航海1口のページ"],
    ["birth-of-double-entry/venetian-method-and-pacioli", "絹の口のもうけ"],
  ] as const;

  it.each(targets)("%s の %s は、誤答の説明に正解の額を書かない", (unitId, stepTitle) => {
    const step = unitMap.get(unitId)!.steps.find((s) => s.title === stepTitle)!;
    const task = step.task!;
    if (task.type !== "calc") throw new Error("calcの課題を想定している");
    const bad = task.wrong_patterns.filter((p) => p.feedback.includes(`${task.answer}です`));
    expect(bad.map((p) => `${p.match}: ${p.feedback}`)).toEqual([]);
  });
});
