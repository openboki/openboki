import { describe, expect, it } from "vitest";
import { accountMap, unitMap } from "./content";
import { gradePost, type TaskOf } from "./grading";

// Issue #901: 出張の仮払いを仮受金、正体の分かった入金の消し側を仮払金と書くと、
// 汎用文だけが出て「立替金と預り金、仮払金と仮受金の取り違え」が付かなかった(預かったお金、仮のお金 ステップ5・8)。
// 当時のステップ9の箱分けは#1026で記帳に置き換えたので、その検査はgrading.issue-627.test.tsの札で行う
const unit = unitMap.get("receivables-and-payables/temporary-and-deposits")!;
const task = (index: number) => unit.steps[index].task;
const line = (account: string, amount: number) => ({ account, amount });
const MISCONCEPTION = "advances_deposits_side_confused";
const GENERIC = "結果の表で何が動くはずか";

describe("出張の仮払い(ステップ5)", () => {
  const advance = task(4) as TaskOf<"post">;

  it("借方を仮受金にすると、仮払金と仮受金の取り違えが付く", () => {
    const result = gradePost(advance, { debit: [line("suspense_receipt", 20000)], credit: [line("cash", 20000)] }, accountMap);
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe(MISCONCEPTION);
    expect(result.feedback).toContain("仮払金");
    expect(result.feedback).not.toContain(GENERIC);
  });
});

describe("正体が分かった(ステップ8)", () => {
  const cleared = task(7) as TaskOf<"post">;

  it("消す側を仮払金にすると、仮払金と仮受金の取り違えが付く", () => {
    const result = gradePost(cleared, { debit: [line("suspense_payment", 50000)], credit: [line("accounts_receivable_other", 50000)] }, accountMap);
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe(MISCONCEPTION);
    expect(result.feedback).toContain("仮受金");
    expect(result.feedback).not.toContain(GENERIC);
  });
});
