import { describe, expect, it } from "vitest";
import { type TaskOf, gradePost, gradePredict } from "./grading";
import { misconceptionMap, unitMap } from "./content";

// Issue #379: 似た4科目(未収入金・未払金・前払金・前受金)の取り違えに誤解IDが無く、「よくある思い込み」が出なかった
const unit = unitMap.get("receivables-and-payables/other-receivables-and-payables")!;

function task<T extends "post" | "predict" | "calc" | "classify">(step: number, type: T) {
  const t = unit.steps[step].task;
  if (t.type !== type) throw new Error(`${type}ではない`);
  return t as TaskOf<T>;
}

function entry(debit: [string, number][], credit: [string, number][]) {
  return {
    debit: debit.map(([account, amount]) => ({ account, amount })),
    credit: credit.map(([account, amount]) => ({ account, amount })),
  };
}

describe("誤答パターンに誤解IDか免除の理由がある(Issue #272の展開)", () => {
  const patterns = unit.steps.flatMap((s, step) => {
    const t = s.task;
    if (!t || !("wrong_patterns" in t)) return [];
    return t.wrong_patterns
      .filter((p) => !(typeof p.match === "object" && p.match !== null && "unbalanced" in p.match))
      .map((p) => ({ step, type: t.type, p }));
  });

  it("貸借不一致以外の誤答パターンがある", () => {
    expect(patterns.length).toBeGreaterThan(0);
  });

  it.each(patterns.map(({ step, type, p }) => [step + 1, type, JSON.stringify(p.match), p]))(
    "ステップ%i(%s)の誤答%sに誤解IDか免除の理由がある",
    (_step, _type, _match, p) => {
      expect(Boolean(p.misconception) !== Boolean(p.no_misconception)).toBe(true);
      if (p.misconception) expect(misconceptionMap.has(p.misconception)).toBe(true);
    },
  );
});

describe("前払金と前受金の取り違えに誤解の説明が付く", () => {
  it("ステップ4: 払った手付金を前受金にする", () => {
    const r = gradePost(task(3, "post"), entry([["advance_received", 10000]], [["cash", 10000]]));
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("advance_payment_received_confused");
  });
  it("ステップ5: 前払金の代わりに前受金を消す", () => {
    const r = gradePost(
      task(4, "post"),
      entry([["purchases", 40000]], [["advance_received", 10000], ["accounts_payable", 30000]]),
    );
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("advance_payment_received_confused");
  });
  it("ステップ6: 純資産が増えると予想するのは、手付金をもうけと読む誤り", () => {
    const r = gradePredict(task(5, "predict"), { asset: "increase", liability: "none", equity: "increase", revenue: "none", expense: "none" });
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("advance_received_is_revenue");
  });
});

// ステップ8の仕分けボードは#917で前受金を売上に振り替える記帳に置き換えた。取り違えの検査はcontent.issue-917.test.tsにある
describe("ステップ8の記帳で前受金の代わりに前払金を消すと誤解IDが付く", () => {
  it("前払金5,000・売掛金15,000 / 売上20,000", () => {
    const r = gradePost(task(7, "post"), entry([["advance_payment", 5000], ["accounts_receivable", 15000]], [["sales", 20000]]));
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("advance_payment_received_confused");
  });
});
