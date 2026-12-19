import { describe, expect, it } from "vitest";
import { type TaskOf, gradePost } from "./grading";
import { accountMap, unitMap } from "./content";

// Issue #904: 返品と運賃のステップ3・4の本文が、直後の記帳の答えを左右・金額まで先に書いていて、
// 運賃を仕入に含めるか発送費にするかを学習者が一度も自分で決めなかった。
// ステップ2は単元で最初の記帳なので見本として残し、3・4は増減まで書いて左右はヒントへ移す
const unit = unitMap.get("merchandise/returns-and-costs")!;

describe("ステップ2: 運賃ごと仕入れる(単元で最初の記帳)", () => {
  it("見本として本文に左右を残す", () => {
    expect(unit.steps[1].narrative).toContain("左は仕入52,000");
  });
});

describe("ステップ3: 傷んだ豆を返す", () => {
  const step = unit.steps[2];
  const task = step.task as TaskOf<"post">;

  it("本文は答えの左右と金額を書かず、何が減るかで止める", () => {
    expect(step.narrative).not.toContain("左に買掛金10,000、右に仕入10,000");
    expect(step.narrative).not.toContain("左に仕入52,000");
    expect(step.narrative).toContain("仕入(費用)が10,000減り");
    expect(step.narrative).toContain("買掛金(負債)も10,000減り");
    expect(step.narrative).toContain("[[reverse_entry");
  });

  it("答えはヒントに残す", () => {
    expect(task.hint).toContain("左に買掛金10,000、右に仕入10,000");
  });
});

describe("ステップ4: 焼き菓子を送る", () => {
  const step = unit.steps[3];
  const task = step.task as TaskOf<"post">;

  it("本文は答えの左右と金額を書かず、運賃の行き先を問いで止める", () => {
    expect(step.narrative).not.toContain("左は売掛金30,000と発送費1,500");
    expect(step.narrative).not.toContain("右は売上30,000と現金1,500");
    expect(step.narrative).not.toContain("発送費にします");
    expect(step.narrative).toContain("[[shipping_expense|発送費]]");
    expect(step.narrative).toContain("仕入に含めるか発送費にするか");
  });

  it("答えはヒントに残す", () => {
    expect(task.hint).toContain("左に売掛金30,000と発送費1,500、右に売上30,000と現金1,500");
  });

  it("運賃を仕入に入れると、発送費を仕入に含める誤解が付く", () => {
    const r = gradePost(
      task,
      {
        debit: [
          { account: "accounts_receivable", amount: 30000 },
          { account: "purchases", amount: 1500 },
        ],
        credit: [
          { account: "sales", amount: 30000 },
          { account: "cash", amount: 1500 },
        ],
      },
      accountMap,
    );
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("shipping_in_purchases");
  });
});
