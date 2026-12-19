import { describe, expect, it } from "vitest";
import { type TaskOf, gradeDebug, gradePost } from "./grading";

// Issue #1125: 誤答パターンが説明する科目の取り違えを貸借逆にして書くと、汎用文だけが出ていた。
// 入れ替えた形に当たるパターンの誤解と説明を、採点で合成して返す
const line = (account: string, amount = 1200000) => ({ account, amount });
const answer = { debit: [line("vehicle")], credit: [line("cash")] };
const task: TaskOf<"post"> = {
  type: "post",
  transaction: "軽バンを現金で買った",
  answer,
  alternatives: [],
  wrong_patterns: [
    { match: { swapped: true }, misconception: "outflow_on_debit", feedback: "左右を入れ替えてみましょう。" },
    { match: { debit: [{ account: "bank_deposit" }], credit: [{ account: "vehicle" }] }, misconception: "deposit_is_cash", feedback: "向きと科目の2つが違います。" },
    { match: { debit: [{ account: "equipment" }] }, misconception: "vehicle_is_equipment", feedback: "備品ではなく車両運搬具です。" },
    { match: { credit: [{ account: "bank_deposit" }] }, misconception: "deposit_is_cash", feedback: "普通預金ではなく現金です。" },
    { match: { debit: [{ account: "vehicle", amount: 120000 }] }, no_misconception: "桁の打ち間違い", feedback: "桁を確かめましょう。" },
  ],
};

describe("取り違えを貸借逆にして書いた仕訳", () => {
  it("入れ替えた形に当たるパターンの誤解が付き、向きの誤りを先に言う", () => {
    const r = gradePost(task, { debit: [line("cash")], credit: [line("equipment")] });
    expect(r).toEqual({ correct: false, misconception: "vehicle_is_equipment", feedback: "借方と貸方が逆です。入れ替えても、まだ直すところがあります。備品ではなく車両運搬具です。" });
  });

  it("手書きの組み合わせパターンがあれば、その文をそのまま返す", () => {
    const r = gradePost(task, { debit: [line("bank_deposit")], credit: [line("vehicle")] });
    expect(r.feedback).toBe("向きと科目の2つが違います。");
  });

  it("誤解IDの無いパターンでも説明を続ける", () => {
    // swappedのパターンは金額の違う貸借逆にも当たるので、それが無い課題で確かめる
    const r = gradePost({ ...task, wrong_patterns: task.wrong_patterns.slice(1) }, { debit: [line("cash", 120000)], credit: [line("vehicle", 120000)] });
    expect(r.misconception).toBeUndefined();
    expect(r.feedback).toBe("借方と貸方が逆です。入れ替えても、まだ直すところがあります。桁を確かめましょう。");
  });

  it("debugの直した仕訳にも効く", () => {
    const debug: TaskOf<"debug"> = { type: "debug", entries: [answer], answer: { index: 0, entry: answer }, wrong_patterns: [task.wrong_patterns[2]] };
    const r = gradeDebug(debug, { index: 0, entry: { debit: [line("cash")], credit: [line("equipment")] } });
    expect(r.misconception).toBe("vehicle_is_equipment");
  });
});

describe("ほかの判定は変わらない", () => {
  it("貸借逆だけならswappedのパターン", () => {
    expect(gradePost(task, { debit: [line("cash")], credit: [line("vehicle")] }).misconception).toBe("outflow_on_debit");
  });

  it("向きが合っている取り違えは元のパターン", () => {
    expect(gradePost(task, { debit: [line("equipment")], credit: [line("cash")] }).feedback).toBe("備品ではなく車両運搬具です。");
  });

  it("パターンが説明しない科目を貸借逆で書いても合成しない", () => {
    const r = gradePost(task, { debit: [line("cash")], credit: [line("building")] });
    expect(r.misconception).toBeUndefined();
    expect(r.feedback).not.toContain("借方と貸方が逆です");
  });

  it("金額だけ違う仕訳に、入れ替えた形でswappedのパターンを当てない", () => {
    const r = gradePost(task, { debit: [line("vehicle", 5)], credit: [line("cash", 5)] });
    expect(r).toEqual({ correct: false, misconception: undefined, feedback: "科目は合っています。金額をもう一度確かめましょう。" });
  });
});
