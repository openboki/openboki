import { describe, expect, it } from "vitest";
import { accountMap, unitMap } from "./content";
import { gradeClassify } from "./grading";

// Issue #896: 固定資産の売却 ステップ6の仕分けで、売却益→純資産、売却損→資産、累計額→純資産に入れると
// 科目の説明だけが出て、しかも売却益の説明「純資産が増えた分だからです」が学習者の考えをそのまま返していた。
// 誤解は付けず(運営者の決定)、その箱に入れたときだけ出る否定文で取り違えをほどく
const task = () => {
  const t = unitMap.get("depreciation/sale-of-fixed-assets")!.steps[5].task;
  if (t.type !== "classify") throw new Error("ステップ6がclassifyではない");
  return t;
};
const right = {
  gain_on_sale_of_fixed_assets: "revenue",
  loss_on_sale_of_fixed_assets: "expense",
  accounts_receivable_other: "asset",
  accumulated_depreciation_equipment: "asset",
};
const feedbackOf = (placed: Record<string, string>, account: string) => gradeClassify(task(), placed, accountMap).wrong.find((w) => w.account === account)!.feedback;

describe("固定資産の売却 ステップ6の取り違えに答える説明(#896)", () => {
  it("売却益を純資産に入れると、収益は純資産が増える原因で純資産そのものではないと言う", () => {
    const feedback = feedbackOf({ ...right, gain_on_sale_of_fixed_assets: "equity" }, "gain_on_sale_of_fixed_assets");
    expect(feedback).toContain("固定資産売却益は収益です。");
    expect(feedback).toContain("純資産そのものではありません。");
    expect(feedback).not.toContain("純資産が増えた分だからです");
  });

  it("売却損を資産に入れると、名前に「固定資産」と付いていても資産ではないと言う", () => {
    const feedback = feedbackOf({ ...right, loss_on_sale_of_fixed_assets: "asset" }, "loss_on_sale_of_fixed_assets");
    expect(feedback).toContain("固定資産売却損は費用です。");
    expect(feedback).toContain("資産そのものではありません。");
  });

  it("累計額を純資産に入れると、純資産ではないと言う", () => {
    const feedback = feedbackOf({ ...right, accumulated_depreciation_equipment: "equity" }, "accumulated_depreciation_equipment");
    expect(feedback).toContain("備品減価償却累計額は資産です。");
    expect(feedback).toContain("純資産ではありません。");
  });

  it("否定文は選んでいない箱には出ない", () => {
    expect(feedbackOf({ ...right, gain_on_sale_of_fixed_assets: "expense" }, "gain_on_sale_of_fixed_assets")).not.toContain("ではありません");
    expect(feedbackOf({ ...right, loss_on_sale_of_fixed_assets: "liability" }, "loss_on_sale_of_fixed_assets")).not.toContain("ではありません");
    expect(feedbackOf({ ...right, accumulated_depreciation_equipment: "liability" }, "accumulated_depreciation_equipment")).not.toContain("ではありません");
  });

  it("既存の誤解の割り当ては変わらない", () => {
    const r = gradeClassify(task(), { ...right, gain_on_sale_of_fixed_assets: "equity", loss_on_sale_of_fixed_assets: "asset", accumulated_depreciation_equipment: "equity" }, accountMap);
    expect(r.correct).toBe(false);
    expect(r.misconceptions).toEqual([]);
    expect(gradeClassify(task(), { ...right, loss_on_sale_of_fixed_assets: "liability" }, accountMap).misconception).toBe("expense_as_liability");
  });
});
