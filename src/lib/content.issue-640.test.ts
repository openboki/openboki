import { describe, expect, it } from "vitest";
import { type TaskOf, gradePost } from "./grading";
import { accountMap, unitMap } from "./content";

// Issue #640: 「商品以外の後払いと手付金」ステップ2で、来月受け取るショーケースの代金を現金・普通預金で書くと
// 「5つの要素の動きは合っています」だけが出て、「代金は来月」の読み落としにも未収入金にも触れなかった
const unit = unitMap.get("receivables-and-payables/other-receivables-and-payables")!;
const step2 = unit.steps[1].task as TaskOf<"post">;

describe("ステップ2: 古いショーケースを売る", () => {
  it.each(["cash", "bank_deposit"])("借方を%sにすると、まだ受け取っていないので未収入金だと説明され、誤解は付かない", (account) => {
    const r = gradePost(step2, { debit: [{ account, amount: 50000 }], credit: [{ account: "equipment", amount: 50000 }] }, accountMap);
    expect(r.correct).toBe(false);
    expect(r.feedback).not.toContain("5つの要素の動きは合っています");
    expect(r.feedback).toContain("未収入金");
    expect(r.misconception).toBeUndefined();
  });

  it("借方現金・貸方売上は、これまで通り備品の売却を売上と思う誤解になる", () => {
    const r = gradePost(step2, { debit: [{ account: "cash", amount: 50000 }], credit: [{ account: "sales", amount: 50000 }] }, accountMap);
    expect(r.misconception).toBe("asset_sale_is_sales");
  });

  it("足した行はno_misconceptionで理由を持つ", () => {
    for (const account of ["cash", "bank_deposit"]) {
      const p = step2.wrong_patterns.find((p) => "debit" in p.match && p.match.debit?.length === 1 && p.match.debit[0].account === account && !p.match.credit);
      expect(p, account).toBeDefined();
      expect(p?.misconception, account).toBeUndefined();
      expect(p?.no_misconception, account).toContain("読み落とし");
    }
  });
});
