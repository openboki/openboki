import { describe, expect, it } from "vitest";
import { misconceptionMap, unitMap } from "./content";
import { gradePost } from "./grading";

// Issue #984: 「決算の日に初めて分かった差額は現金過不足を通さず直接雑損にする」という規則が、課題の無いふりかえりにしか無く、
// 確かめる場面が無かった。本文が箱を言い終えた科目の箱分け(ステップ8)を、この取引を記帳するpostに置き換えた
const unit = unitMap.get("cash-and-deposits/cash-over-and-short")!;
const entry = (debit: [string, number], credit: [string, number]) => ({
  debit: [{ account: debit[0], amount: debit[1] }],
  credit: [{ account: credit[0], amount: credit[1] }],
});

const closingDayPost = () => {
  // 最後のふりかえりは除く
  const step = unit.steps.slice(0, -1).find((s) => s.task.type === "post" && s.task.transaction.includes("決算日に金庫の現金を数えた"));
  if (!step || step.task.type !== "post") throw new Error("決算日に数えた差額の記帳が無い");
  return step.task;
};

describe("金庫のお金が合わない: 決算日に初めて分かった差額を記帳で確かめる(Issue #984)", () => {
  it("課題のあるステップに、決算日に初めて分かった差額を現金過不足を通さず雑損にする記帳がある", () => {
    const task = closingDayPost();
    expect(task.answer.debit).toEqual([{ account: "miscellaneous_loss", amount: 500 }]);
    expect(task.answer.credit).toEqual([{ account: "cash", amount: 500 }]);
  });

  it("期中と同じように現金過不足に預けると、誤解が付く", () => {
    const r = gradePost(closingDayPost(), entry(["cash_over_and_short", 500], ["cash", 500]));
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("closing_day_shortage_suspended");
    expect(misconceptionMap.has(r.misconception!)).toBe(true);
    expect(r.feedback).toContain("預ける理由がありません");
  });

  it("預けていないのに振り替えの形(雑損 / 現金過不足)で書いても、同じ誤解が付く", () => {
    const r = gradePost(closingDayPost(), entry(["miscellaneous_loss", 500], ["cash_over_and_short", 500]));
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("closing_day_shortage_suspended");
    expect(r.feedback).toContain("右に現金500");
  });

  it("箱分けのステップは無くなり、ふりかえりには規則の文が残る", () => {
    expect(unit.steps.some((s) => s.task.type === "classify")).toBe(false);
    const review = unit.steps[unit.steps.length - 1];
    expect(review.title).toContain("ふりかえり");
    expect(review.narrative).toMatch(/決算の日に.*直接/);
  });
});
