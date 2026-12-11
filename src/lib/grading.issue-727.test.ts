import { describe, expect, it } from "vitest";
import { unitMap } from "./content";
import { type TaskOf, gradeCalc } from "./grading";

// Issue #727: 「減価償却とは何か」ステップ3(もしマシンも全部費用にしたら)でマシン代の600000や、
// 340,000を足し忘れた-600000を答えると、取り違えた数字に触れず汎用文だけが出た
function task() {
  const t = unitMap.get("depreciation/what-is-depreciation")!.steps[2].task;
  if (t.type !== "calc") throw new Error("calcではない");
  return t as TaskOf<"calc">;
}

describe("減価償却とは何か ステップ3の当期純利益", () => {
  it("マシン代の600000には、費用の額であることと340,000から引くことを返す", () => {
    const result = gradeCalc(task(), 600000);
    expect(result.correct).toBe(false);
    expect(result.misconception).toBeUndefined();
    expect(result.feedback).toContain("費用の額");
    expect(result.feedback).toContain("340,000");
    expect(result.feedback).not.toContain("まだ合っていません");
  });

  it("340,000を足し忘れた-600000には、0ではなく340,000から始めることを返す", () => {
    const result = gradeCalc(task(), -600000);
    expect(result.correct).toBe(false);
    expect(result.misconception).toBeUndefined();
    expect(result.feedback).toContain("340,000");
    expect(result.feedback).not.toContain("まだ合っていません");
  });

  it.each([
    { value: 260000, text: "符号が逆" },
    { value: -240000, text: "電気代の20,000" },
  ])("$valueは従来どおり「$text」の案内", ({ value, text }) => {
    expect(gradeCalc(task(), value).feedback).toContain(text);
  });

  it("正答-260000は正解のまま", () => {
    expect(gradeCalc(task(), -260000).correct).toBe(true);
  });
});
