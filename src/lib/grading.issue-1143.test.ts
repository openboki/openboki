import { describe, expect, it } from "vitest";
import { type TaskOf, gradePost } from "./grading";
import { accountMap, unitMap } from "./content";

// Issue #1143: 2行とも科目が違う誤答(#702の経路)が、最初に当たったパターンの説明だけを返し、
// 片方を直した学習者を2回目の誤答にしていた。誤りの行ごとの説明を並べる
const unit = unitMap.get("receivables-and-payables/other-receivables-and-payables")!;
const task = unit.steps[1].task as TaskOf<"post">;
const grade = (debit: string, credit: string) =>
  gradePost(task, { debit: [{ account: debit, amount: 50000 }], credit: [{ account: credit, amount: 50000 }] }, accountMap);

describe("商品以外の後払いと手付金 ステップ2", () => {
  it("売掛金 / 売上は、売掛金と売上の両方の説明を出す", () => {
    const r = grade("accounts_receivable", "sales");
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("nontrade_as_trade");
    expect(r.feedback).toContain("未収入金を使います");
    expect(r.feedback).toContain("売上は商品を売ったときだけです");
  });

  it("未払金 / 売上は、売上と未払金の両方の説明を出す", () => {
    const r = grade("accounts_payable_other", "sales");
    expect(r.misconception).toBe("asset_sale_is_sales");
    expect(r.feedback).toContain("売上は商品を売ったときだけです");
    expect(r.feedback).toContain("未払金は「後で払う義務」");
  });

  it("1行だけの誤答の説明は変えない", () => {
    expect(grade("accounts_receivable", "equipment").feedback).toBe("売掛金は商品を売ったときの科目です。備品のような商品以外の物は未収入金を使います。");
    expect(grade("accounts_receivable_other", "sales").feedback).toBe("売上は商品を売ったときだけです。備品を売ったときは、備品そのものを減らします。");
  });
});
