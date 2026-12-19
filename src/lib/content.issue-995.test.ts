import { describe, expect, it } from "vitest";
import { accountMap, unitMap } from "./content";
import { gradePost } from "./grading";

// Issue #995: 「仕入と売上」で現金を普通預金と書くと、5要素の動きが合うので汎用文だけが出ていた。
// 現金の記帳にはすべて現金と普通預金の取り違えの誤解deposit_is_cashを付ける
// (売上の記帳は#980で予想に変わったので、2つの仕入の記帳で見る)
const unit = unitMap.get("merchandise/three-account-method")!;

function postTask(prefix: string) {
  const t = unit.steps.map((s) => s.task).find((t) => t.type === "post" && t.transaction.startsWith(prefix));
  if (t?.type !== "post") throw new Error(`${prefix}のpostが見つからない`);
  return t;
}

describe("仕入と売上: 現金の記帳", () => {
  it("ステップ3の仕入20,000 / 普通預金20,000に、現金と普通預金の取り違えの誤解が付く", () => {
    const r = gradePost(postTask("焼き菓子"), { debit: [{ account: "purchases", amount: 20000 }], credit: [{ account: "bank_deposit", amount: 20000 }] }, accountMap);
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("deposit_is_cash");
    expect(r.feedback).toContain("現金で支払");
  });

  it("ステップ3の貸借が逆の現金20,000 / 仕入20,000は、これまでどおり貸借逆の誤解を返す", () => {
    const r = gradePost(postTask("焼き菓子"), { debit: [{ account: "cash", amount: 20000 }], credit: [{ account: "purchases", amount: 20000 }] }, accountMap);
    expect(r.misconception).toBe("outflow_on_debit");
  });

  it("ステップ2の仕入30,000 / 普通預金30,000は、これまでどおり同じ誤解を返す", () => {
    const r = gradePost(postTask("問屋から"), { debit: [{ account: "purchases", amount: 30000 }], credit: [{ account: "bank_deposit", amount: 30000 }] }, accountMap);
    expect(r.misconception).toBe("deposit_is_cash");
  });
});
