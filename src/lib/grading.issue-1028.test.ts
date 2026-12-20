import { describe, expect, it } from "vitest";
import { unitMap } from "./content";
import { gradePost, type TaskOf } from "./grading";

// Issue #1028: 定額法のステップ2(軽バンを現金で買った)で、貸方を当座預金・未払金と書くと、
// 誤答パターンが無く汎用文だけが出て、現金で払ったことを言う説明が付かなかった
const unit = unitMap.get("depreciation/straight-line")!;
const task = unit.steps.find((s) => s.task?.type === "post" && s.task.answer.debit[0].account === "vehicle")!.task as TaskOf<"post">;

describe("定額法 ステップ2で現金払いの貸方を別の科目にする", () => {
  it("貸方を当座預金にすると、払ったのは現金だと言う個別の説明を返す", () => {
    const r = gradePost(task, { debit: [{ account: "vehicle", amount: 1200000 }], credit: [{ account: "checking_account", amount: 1200000 }] });
    expect(r.correct).toBe(false);
    expect(r.feedback).not.toContain("使っている科目を見直しましょう");
    expect(r.feedback).toContain("現金");
    expect(r.feedback).toContain("当座預金");
  });
  it("貸方を未払金にすると、代金は払い終えていると言う個別の説明を返す", () => {
    const r = gradePost(task, { debit: [{ account: "vehicle", amount: 1200000 }], credit: [{ account: "accounts_payable_other", amount: 1200000 }] });
    expect(r.correct).toBe(false);
    expect(r.feedback).not.toContain("結果の表で何が動くはずかを考えて");
    expect(r.feedback).toContain("現金");
    expect(r.feedback).toContain("未払金");
  });
  it("貸方を普通預金にすると従来どおり誤解「現金と普通預金の取り違え」を返す", () => {
    const r = gradePost(task, { debit: [{ account: "vehicle", amount: 1200000 }], credit: [{ account: "bank_deposit", amount: 1200000 }] });
    expect(r.misconception).toBe("deposit_is_cash");
  });
  it("正解の車両運搬具 / 現金は正解のまま", () => {
    expect(gradePost(task, { debit: [{ account: "vehicle", amount: 1200000 }], credit: [{ account: "cash", amount: 1200000 }] }).correct).toBe(true);
  });
});
