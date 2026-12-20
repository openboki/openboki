import { expect, it } from "vitest";
import { unitMap } from "./content";

// Issue #634: 「金庫のお金が合わない」の仕分けで雑損を負債に入れても、
// task.misconceptionsが空で誤解が付かなかった(classifyステップで空なのはこの単元だけだった)。
// その仕分けは#984で決算日の不足を記帳するpostに置き換えたので、ここでは全単元の横断検査だけを残す
it("科目を箱に分けるclassifyステップに、misconceptionsが空の単元が無い", () => {
  for (const unit of unitMap.values()) {
    for (const [i, step] of unit.steps.entries()) {
      if (step.task.type !== "classify" || step.task.labels) continue;
      expect(Object.keys(step.task.misconceptions).length, `${unit.id} ステップ${i + 1}`).toBeGreaterThan(0);
    }
  }
});
