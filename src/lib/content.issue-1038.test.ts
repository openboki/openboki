import { describe, expect, it } from "vitest";
import { unitMap } from "./content";

// Issue #1038: ステップ1は元手390に「これまでのもうけが積み上がって」いると言うので、
// ステップ7の正解文は「初めて元手に積み上がりました」ではなく、記帳で移したことが初めてだと分かる言い方にする
describe("航海の儲けと複式の発見: もうけが元手に積み上がった時期の説明", () => {
  const unit = unitMap.get("birth-of-double-entry/venture-profit-and-double-entry")!;
  const step1 = unit.steps.find((s) => s.title === "胡椒の商いでいくらもうかった?")!;
  const step7 = unit.steps.find((s) => s.title === "もうけを元手に移す")!;

  it("ステップ1は元手390にこれまでのもうけが積み上がっていると説明する", () => {
    expect(step1.narrative).toContain("これまでのもうけが積み上がって390");
  });

  it("ステップ7の正解文は、記帳で元手に移したことが初めてだと言う", () => {
    const task = step7.task!;
    if (task.type !== "post") throw new Error("ステップ7は記帳の課題のはず");
    const success = task.success;
    expect(success).not.toContain("初めて元手に積み上がりました");
    expect(success).toContain("記帳で元手に移したのは、これが初めてです");
  });
});
