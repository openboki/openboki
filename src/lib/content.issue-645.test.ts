import { describe, expect, it } from "vitest";
import { units } from "#content";

// Issue #645: 「返品と運賃」の誤答パターンに、misconceptionもno_misconceptionも無いものが11件あった。
// 貸借不一致(unbalanced)を除くすべての誤答パターンが、誤解IDか付けない理由を持つことを固定する
describe("返品と運賃の誤答パターン", () => {
  const unit = units.find((u) => u.id === "merchandise/returns-and-costs")!;
  const patterns = unit.steps.flatMap((s, i) => {
    const task = s.task;
    if (!task || !("wrong_patterns" in task)) return [];
    return task.wrong_patterns.map((p) => ({ step: i + 1, ...p }));
  });

  it("unbalanced以外の誤答パターンはmisconceptionかno_misconceptionを持つ", () => {
    const missing = patterns
      .filter((p) => !(typeof p.match === "object" && "unbalanced" in p.match && p.match.unbalanced))
      .filter((p) => !p.misconception && !p.no_misconception)
      .map((p) => `step${p.step} ${JSON.stringify(p.match)}`);
    expect(missing).toEqual([]);
  });

  it("今月の仕入に返品を引き忘れた52000には誤解が付く", () => {
    const pattern = patterns.find((p) => p.step === 6 && p.match === 52000);
    expect(pattern?.misconception).toBe("return_as_new_transaction");
  });
});
