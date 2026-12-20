import { describe, expect, it } from "vitest";
import { unitMap } from "./content";
import { gradePost, type TaskOf } from "./grading";

// Issue #923: 貸倒れを見積もるのステップ7(差額補充法で足りない2,000を足す)で、戻す側の科目を書く・右を減価償却累計額にする・
// 去年の残高4,000を積む誤答に説明が付かず、汎用文だけだった
const unit = unitMap.get("bad-debts/allowance-for-doubtful-accounts")!;
const task = unit.steps[6].task as TaskOf<"post">;
const GENERIC = "結果の表で何が動くはずか";

describe("貸倒れを見積もるのステップ7(差額を記帳する)", () => {
  it("課題は繰入2,000 / 貸倒引当金2,000の記帳", () => {
    expect(task.type).toBe("post");
    expect(task.answer.debit).toEqual([{ account: "provision_for_doubtful_accounts", amount: 2000 }]);
    expect(task.answer.credit).toEqual([{ account: "allowance_for_doubtful_accounts", amount: 2000 }]);
  });
  it("貸倒引当金2,000 / 戻入2,000は、足すか戻すかの向きを取り違えた誤解と残高と見積額の比べ方を返す", () => {
    const r = gradePost(task, {
      debit: [{ account: "allowance_for_doubtful_accounts", amount: 2000 }],
      credit: [{ account: "reversal_of_allowance", amount: 2000 }],
    });
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("allowance_replenishment_direction_confused");
    expect(r.feedback).toContain("足りない");
    expect(r.feedback).not.toContain(GENERIC);
  });
  it("繰入2,000 / 戻入2,000は、同じ誤解で右は貸倒引当金だと返す", () => {
    const r = gradePost(task, {
      debit: [{ account: "provision_for_doubtful_accounts", amount: 2000 }],
      credit: [{ account: "reversal_of_allowance", amount: 2000 }],
    });
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("allowance_replenishment_direction_confused");
    expect(r.feedback).toContain("右は貸倒引当金");
    expect(r.feedback).not.toContain(GENERIC);
  });
  it("戻入2,000 / 貸倒引当金2,000の貸借逆は、向きの誤解に貸借逆の案内を前置きして返す", () => {
    const r = gradePost(task, {
      debit: [{ account: "reversal_of_allowance", amount: 2000 }],
      credit: [{ account: "allowance_for_doubtful_accounts", amount: 2000 }],
    });
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("allowance_replenishment_direction_confused");
    expect(r.feedback).toContain("借方と貸方が逆です");
  });
  it("繰入2,000 / 減価償却累計額2,000は、誤解を付けずに2つの評価勘定を言い分ける", () => {
    const r = gradePost(task, {
      debit: [{ account: "provision_for_doubtful_accounts", amount: 2000 }],
      credit: [{ account: "accumulated_depreciation", amount: 2000 }],
    });
    expect(r.correct).toBe(false);
    expect(r.misconception).toBeUndefined();
    expect(r.feedback).toContain("減価償却累計額");
    expect(r.feedback).toContain("売掛金から差し引く");
    expect(r.feedback).not.toContain("使っている科目を見直しましょう");
  });
  it("繰入4,000 / 貸倒引当金4,000は、誤解を付けずに去年の残高だと返す", () => {
    const r = gradePost(task, {
      debit: [{ account: "provision_for_doubtful_accounts", amount: 4000 }],
      credit: [{ account: "allowance_for_doubtful_accounts", amount: 4000 }],
    });
    expect(r.correct).toBe(false);
    expect(r.misconception).toBeUndefined();
    expect(r.feedback).toContain("去年");
    expect(r.feedback).not.toContain("金額をもう一度確かめましょう");
  });
  it("繰入6,000 / 貸倒引当金6,000は従来どおり毎年まるごと積む誤解のまま", () => {
    const r = gradePost(task, {
      debit: [{ account: "provision_for_doubtful_accounts", amount: 6000 }],
      credit: [{ account: "allowance_for_doubtful_accounts", amount: 6000 }],
    });
    expect(r.misconception).toBe("allowance_full_amount_each_year");
  });
  it("貸倒引当金2,000 / 繰入2,000の貸借逆は従来どおり評価勘定の向きの誤解のまま", () => {
    const r = gradePost(task, {
      debit: [{ account: "allowance_for_doubtful_accounts", amount: 2000 }],
      credit: [{ account: "provision_for_doubtful_accounts", amount: 2000 }],
    });
    expect(r.misconception).toBe("allowance_direction_confused");
  });
  it("正解の繰入2,000 / 貸倒引当金2,000は正解のまま", () => {
    expect(
      gradePost(task, {
        debit: [{ account: "provision_for_doubtful_accounts", amount: 2000 }],
        credit: [{ account: "allowance_for_doubtful_accounts", amount: 2000 }],
      }).correct,
    ).toBe(true);
  });
});
