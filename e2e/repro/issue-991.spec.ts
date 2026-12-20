import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";

// Issue #991: ステップ5「ページを読む」の答えがステップ2と同じ70で、ステップ2の成功文を覚えていれば表を読まずに通った。
// ステップ4は直前の段落とヒントが5行の左右を動詞ごとに言い切り、本文を写すだけで解けた
type Step = { title: string; narrative: string; task?: { type: string; answer?: number; hint?: string } };

function unitSteps(): Step[] {
  const units = JSON.parse(readFileSync(".velite/units.json", "utf8")) as { id: string; steps: Step[] }[];
  return units.find((u) => u.id === "birth-of-double-entry/memorandum-and-personal-accounts")!.steps;
}

test("ページを読む課題の答えが、覚え書きから数えた課題の答えと違う", () => {
  const calcs = unitSteps().filter((s) => s.task?.type === "calc");
  expect(calcs.length).toBeGreaterThanOrEqual(2);
  expect(calcs[1].task!.answer).not.toBe(calcs[0].task!.answer);
});

test("残りの行を写すの本文とヒントが、売った・買った・受け取った・払ったの左右を列挙しない", () => {
  const step = unitSteps().find((s) => s.task?.type === "classify")!;
  const verbRule = /(売った|買った|受け取った|払った)(ら|たとき|は)[^。]*(左|右)/;
  expect(step.narrative).not.toMatch(verbRule);
  expect(step.task!.hint).not.toMatch(verbRule);
  expect(step.task!.hint).not.toContain("彼に売った・彼に払ったは左");
});
