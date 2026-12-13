import { expect, it } from "vitest";
import { units } from "#content";

// Issue #920: 誤答パターンは貸借不一致(unbalanced)を除き、misconceptionかno_misconceptionのどちらかを持つ(content-model.md 3.5、#272)
it("unbalanced以外の誤答パターンはmisconceptionかno_misconceptionを持つ", () => {
  const missing: string[] = [];
  for (const unit of units) {
    unit.steps.forEach((step, index) => {
      if (!step.task || !("wrong_patterns" in step.task)) return;
      for (const pattern of step.task.wrong_patterns ?? []) {
        const match = pattern.match as { unbalanced?: boolean } | number | string;
        if (typeof match === "object" && match.unbalanced) continue;
        if (!pattern.misconception && !pattern.no_misconception) missing.push(`${unit.id} ステップ${index + 1} ${JSON.stringify(pattern.match)}`);
      }
    });
  }
  expect(missing).toEqual([]);
});
