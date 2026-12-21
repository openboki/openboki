import { describe, expect, it } from "vitest";
import { type TaskOf } from "./grading";
import { conceptMap, unitMap } from "./content";

// Issue #1215: 用語「雑損・雑益」「振替」の例が、単元「金庫のお金が合わない」の課題の数字と答えをそのまま使っていた。
// ステップ4のcalcの答え1,000と、ステップ3・5の正解の仕訳を、用語を1回開くだけで写せた(#998と同じ形)
const unit = unitMap.get("cash-and-deposits/cash-over-and-short")!;
const unitNumbers = ["300,000", "297,000", "3,000", "2,000", "1,000"];
const examples = ["cash_over_and_short", "miscellaneous_loss_gain", "temporary_account", "transfer_entry"].map(
  (id) => conceptMap.get(id)!.example!,
);

describe("用語「雑損・雑益」の例", () => {
  const example = conceptMap.get("miscellaneous_loss_gain")!.example!;

  it("ステップ4のcalcの答えと、単元の3,000 / 2,000を使わない", () => {
    const task = unit.steps[3].task as TaskOf<"calc">;
    expect(task.answer).toBe(1000);
    for (const n of unitNumbers) expect(example).not.toContain(n);
  });

  it("残った分を雑損にする計算例を、金額つきで示す", () => {
    expect(example).toMatch(/残り[\d,]+円/);
    expect(example).toMatch(/雑損/);
  });
});

describe("用語「振替」の例", () => {
  const example = conceptMap.get("transfer_entry")!.example!;

  it("ステップ3の正解の仕訳「通信費2,000 / 現金過不足2,000」を書かない", () => {
    const task = unit.steps[2].task as TaskOf<"predict">;
    expect(task.entry.debit[0]).toEqual({ account: "communication_expense", amount: 2000 });
    expect(example).not.toContain("通信費2,000");
    expect(example).not.toContain("現金過不足2,000");
    for (const n of unitNumbers) expect(example).not.toContain(n);
  });

  it("移す元と移す先を、金額つきで示す", () => {
    expect(example).toMatch(/現金過不足/);
    expect(example).toMatch(/減らす側/);
    expect(example).toMatch(/増やす側/);
    expect(example).toMatch(/[\d,]+円/);
  });
});

describe("現金・預金の用語の例", () => {
  it("現金過不足と仮勘定の例も、ステップ2の答え3,000と帳簿・金庫の残高を使わない", () => {
    const task = unit.steps[1].task as TaskOf<"post">;
    expect(task.answer.debit[0]).toEqual({ account: "cash_over_and_short", amount: 3000 });
    for (const example of examples) for (const n of unitNumbers) expect(example).not.toContain(n);
  });
});

describe("ステップ4の本文", () => {
  it("初めて使う「雑損」を用語リンクにする", () => {
    expect(unit.steps[3].narrative).toContain("[[miscellaneous_loss_gain|雑損]]");
  });
});
