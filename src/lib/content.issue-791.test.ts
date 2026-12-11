import { describe, expect, it } from "vitest";
import { units } from "#content";

// Issue #791: 「仕入と売上」ステップ4と「掛け取引」ステップ3の誤答文が「商品を資産として持っていたわけではない」と言い、
// 「売れ残りは決算で繰越商品(資産)に移す」と食い違っていた。三分法は期中に商品を帳簿の資産に載せないだけなので、
// 商品そのものを資産でないと言う文を含まないことを固定する
describe("三分法の誤答文は商品そのものを資産でないと言わない", () => {
  const feedbacks = (unitId: string) => {
    const unit = units.find((u) => u.id === unitId)!;
    return unit.steps.flatMap((s, i) => {
      const task = s.task;
      if (!task || !("wrong_patterns" in task)) return [];
      return task.wrong_patterns.map((p) => ({ step: i + 1, match: p.match, feedback: p.feedback }));
    });
  };

  it.each(["merchandise/three-account-method", "merchandise/credit-transactions"])("%s", (unitId) => {
    const offending = feedbacks(unitId)
      .filter((p) => p.feedback.includes("資産として持っていたわけではない"))
      .map((p) => `step${p.step} ${JSON.stringify(p.match)}`);
    expect(offending).toEqual([]);
  });

  it("仕入と売上 ステップ4で貸方を繰越商品にした説明は、帳簿の繰越商品が0であることを言う", () => {
    const pattern = feedbacks("merchandise/three-account-method").find(
      (p) =>
        p.step === 4 &&
        typeof p.match === "object" &&
        "credit" in p.match &&
        p.match.credit?.some((c) => c.account === "merchandise_inventory"),
    );
    expect(pattern?.feedback).toContain("繰越商品");
    expect(pattern?.feedback).toContain("売上");
  });
});
