import { describe, expect, it } from "vitest";
import { accountMap, misconceptionMap, unitMap } from "./content";
import { gradePost } from "./grading";

// Issue #733: 「小切手で払う」で当座預金の代わりに当座借越を書く・振り替えの左右を両方当座預金にすると、
// 既存の誤解(overdraft_is_deposit、deposit_kinds_confused)があるのに汎用文だけが出た
function post(index: number) {
  const t = unitMap.get("cash-and-deposits/checking-account")!.steps[index].task;
  if (t.type !== "post") throw new Error("postではない");
  return t;
}
const open = post(1);
const purchase = post(3);

describe("当座預金を開く(ステップ2)", () => {
  it("左右とも当座預金は、普通預金 / 普通預金と同じく「預金はどれも同じ科目」", () => {
    const result = gradePost(open, { debit: [{ account: "checking_account", amount: 200000 }], credit: [{ account: "checking_account", amount: 200000 }] }, accountMap);
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("deposit_kinds_confused");
    expect(result.feedback).toContain("普通預金");
    expect(result.feedback).not.toContain("使っている科目を見直しましょう");
  });

  it("左に当座借越は「当座借越も預金の仲間」", () => {
    const result = gradePost(open, { debit: [{ account: "bank_overdraft", amount: 200000 }], credit: [{ account: "bank_deposit", amount: 200000 }] }, accountMap);
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("overdraft_is_deposit");
    expect(result.feedback).toContain("当座借越");
    expect(result.feedback).not.toContain("まだ合っていません");
  });

  it("従来の誤答パターンは変わらない", () => {
    const amount = 200000;
    expect(gradePost(open, { debit: [{ account: "bank_deposit", amount }], credit: [{ account: "checking_account", amount }] }, accountMap).misconception).toBe("outflow_on_debit");
    expect(gradePost(open, { debit: [{ account: "checking_account", amount }], credit: [{ account: "cash", amount }] }, accountMap).misconception).toBe("deposit_is_cash");
    expect(gradePost(open, { debit: [{ account: "bank_deposit", amount }], credit: [{ account: "bank_deposit", amount }] }, accountMap).misconception).toBe("deposit_kinds_confused");
    expect(gradePost(open, { debit: [{ account: "checking_account", amount }], credit: [{ account: "bank_deposit", amount }] }, accountMap).correct).toBe(true);
  });
});

describe("仕入も小切手で(ステップ4)", () => {
  it("右に当座借越は「当座借越も預金の仲間」", () => {
    const result = gradePost(purchase, { debit: [{ account: "purchases", amount: 25000 }], credit: [{ account: "bank_overdraft", amount: 25000 }] }, accountMap);
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("overdraft_is_deposit");
    expect(result.feedback).toContain("当座預金");
    expect(result.feedback).not.toContain("まだ合っていません");
  });

  it("従来の誤答パターンは変わらない", () => {
    const debit = [{ account: "purchases", amount: 25000 }];
    expect(gradePost(purchase, { debit, credit: [{ account: "cash", amount: 25000 }] }, accountMap).misconception).toBe("check_is_cash");
    expect(gradePost(purchase, { debit, credit: [{ account: "bank_deposit", amount: 25000 }] }, accountMap).misconception).toBe("deposit_kinds_confused");
    expect(gradePost(purchase, { debit, credit: [{ account: "accounts_payable", amount: 25000 }] }, accountMap).misconception).toBe("issued_check_leaves_payable");
    expect(gradePost(purchase, { debit, credit: [{ account: "checking_account", amount: 25000 }] }, accountMap).correct).toBe(true);
  });
});

describe("誤解の定義", () => {
  it.each(["overdraft_is_deposit", "deposit_kinds_confused"])("%sはmisconceptions.yamlにある", (id) => {
    expect(misconceptionMap.get(id)?.remediation).toBe("cash-and-deposits/checking-account");
  });
});
