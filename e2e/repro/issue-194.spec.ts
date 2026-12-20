import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

// Issue #194: 雑損を「使ってしまった」お金と説明していた(当時のステップ8「箱に分ける」。#984で記帳に置き換わった)
test("雑損を「使ってしまった」お金と説明しない", () => {
  const units = JSON.parse(readFileSync(".velite/units.json", "utf8"));
  const unit = units.find((u: { id: string }) => u.id === "cash-and-deposits/cash-over-and-short");
  for (const step of unit.steps) {
    const texts = [step.narrative, step.task.success, step.task.hint, ...(step.task.wrong_patterns ?? []).map((p: { feedback: string }) => p.feedback)];
    for (const text of texts) expect(text ?? "", step.title).not.toContain("使ってしまって");
  }
});
