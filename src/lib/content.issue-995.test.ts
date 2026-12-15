import { describe, expect, it } from "vitest";
import { accountMap, unitMap } from "./content";
import { gradePost } from "./grading";

// Issue #995: 「仕入と売上」のステップ4(現金で売る)で借方の現金を普通預金と書くと、5要素の動きが合うので汎用文だけが出ていた。
// ステップ2(現金で仕入れる)の貸方には同じ取り違えの誤解deposit_is_cashが付くので、ステップ4の借方にも同じ誤解を付ける
const unit = unitMap.get("merchandise/three-account-method")!;

function postTask(prefix: string) {
  const t = unit.steps.map((s) => s.task).find((t) => t.type === "post" && t.transaction.startsWith(prefix));
  if (t?.type !== "post") throw new Error(`${prefix}のpostが見つからない`);
  return t;
}

const sell = () => postTask("コーヒー豆と焼き菓子");

describe("仕入と売上 ステップ4: 豆と菓子が売れる", () => {
  it("普通預金90,000 / 売上90,000に、現金と普通預金の取り違えの誤解が付く", () => {
    const r = gradePost(sell(), { debit: [{ account: "bank_deposit", amount: 90000 }], credit: [{ account: "sales", amount: 90000 }] }, accountMap);
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("deposit_is_cash");
    expect(r.feedback).toContain("現金で受け取");
  });

  it("現金45,000・普通預金45,000 / 売上90,000にも同じ誤解が付く", () => {
    const r = gradePost(
      sell(),
      {
        debit: [
          { account: "cash", amount: 45000 },
          { account: "bank_deposit", amount: 45000 },
        ],
        credit: [{ account: "sales", amount: 90000 }],
      },
      accountMap,
    );
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("deposit_is_cash");
  });

  it("貸借が逆の売上90,000 / 現金90,000は、これまでどおり貸借逆の誤解を返す", () => {
    const r = gradePost(sell(), { debit: [{ account: "sales", amount: 90000 }], credit: [{ account: "cash", amount: 90000 }] }, accountMap);
    expect(r.misconception).toBe("debit_means_increase");
  });

  it("ステップ2の仕入30,000 / 普通預金30,000は、これまでどおり同じ誤解を返す", () => {
    const r = gradePost(postTask("問屋から"), { debit: [{ account: "purchases", amount: 30000 }], credit: [{ account: "bank_deposit", amount: 30000 }] }, accountMap);
    expect(r.misconception).toBe("deposit_is_cash");
  });
});
