import { describe, expect, it } from "vitest";
import { accountMap, misconceptionMap, unitMap } from "./content";
import { gradePost, type TaskOf } from "./grading";

// Issue #903: 預り金を前受金、立て替えた送料を旅費交通費、未収入金の回収を未払金・雑益と書くと、
// 同じ単元の隣の科目では付く誤解が付かず汎用文だけが出た(預かったお金、仮のお金 ステップ2・4・8)
const unit = unitMap.get("receivables-and-payables/temporary-and-deposits")!;
const task = (index: number) => unit.steps[index].task as TaskOf<"post">;
const line = (account: string, amount: number) => ({ account, amount });
const GENERIC = /使っている科目を見直しましょう|結果の表で何が動くはずか/;

describe("給料を払う(ステップ2)", () => {
  const salary = task(1);

  it("預り金を前受金にすると、預かったお金の科目の取り違えが付く", () => {
    const result = gradePost(salary, { debit: [line("salaries_expense", 100000)], credit: [line("bank_deposit", 97000), line("advance_received", 3000)] }, accountMap);
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("deposit_received_accounts_confused");
    expect(result.feedback).toContain("前受金");
    expect(result.feedback).not.toMatch(GENERIC);
  });

  it("誤解の説明文が前受金も挙げる", () => {
    const m = misconceptionMap.get("deposit_received_accounts_confused")!;
    expect(m.description).toContain("前受金");
    expect(m.correct).toContain("前受金");
  });
});

describe("スタッフの代わりに払う(ステップ4)", () => {
  const advance = task(3);

  it("借方を旅費交通費にすると、立て替えたお金は費用が付く", () => {
    const result = gradePost(advance, { debit: [line("travel_expense", 2000)], credit: [line("cash", 2000)] }, accountMap);
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("advance_for_others_is_expense");
    expect(result.feedback).toContain("立替金");
    expect(result.feedback).not.toMatch(GENERIC);
  });
});

describe("正体が分かった(ステップ8)", () => {
  const cleared = task(7);

  it("貸方を未払金にすると、未収入金と未払金の取り違えが付く", () => {
    const result = gradePost(cleared, { debit: [line("suspense_receipt", 50000)], credit: [line("accounts_payable_other", 50000)] }, accountMap);
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("nontrade_receivable_payable_confused");
    expect(result.feedback).toContain("未収入金");
    expect(result.feedback).not.toMatch(GENERIC);
  });

  it("貸方を雑益にすると、回収した代金は収益が付く", () => {
    const result = gradePost(cleared, { debit: [line("suspense_receipt", 50000)], credit: [line("miscellaneous_gain", 50000)] }, accountMap);
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("receivable_collection_is_revenue");
    expect(result.feedback).toContain("未収入金");
    expect(result.feedback).not.toMatch(GENERIC);
  });
});
