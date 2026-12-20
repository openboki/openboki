import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

// Issue #1014: 期中の売却は、今年の分を計上する理由をステップ2で発生主義とし、ステップ5・8では
// 「書き忘れても当期純利益は変わらない」として費用の区分を理由にしていた。理由が途中で替わったように読めないよう、
// 2つの理由(使った期間の費用にする発生主義、減価償却費と売却損の内訳)を本文で分けて示し、最初と最後で同じ2つを挙げる
type Step = { title: string; narrative: string; task?: { success: string } };
const unit = JSON.parse(readFileSync(".velite/units.json", "utf8")).find((u: { id: string }) => u.id === "depreciation/sale-during-period");
const step = (title: string): Step => {
  const s = unit.steps.find((s: Step) => s.title === title);
  if (!s) throw new Error(`ステップが無い: ${title}`);
  return s;
};

test("ステップ2は、今年の分を書く理由が2つあると言い、発生主義を1つめとして導入する(ステップ2)", () => {
  const narrative = step("売る日までに使った分").narrative;
  expect(narrative).toContain("理由は2つあります");
  expect(narrative).toContain("[[accrual_basis|発生主義]]");
  expect(narrative).toContain("2つめは");
});

test("今年の分を書かなかったときの正解後は、当期純利益が変わらないと言ったうえで内訳の違いを2つめの理由として結ぶ(ステップ5)", () => {
  const success = step("今年の分を書かなかったら").task?.success ?? "";
  expect(success).toContain("当期純利益");
  expect(success).toContain("2つめの理由");
});

test("ふりかえりは、ステップ2と同じ2つの理由(発生主義と内訳)を挙げる(ステップ8)", () => {
  const narrative = step("ふりかえり").narrative;
  expect(narrative).toContain("理由は2つ");
  expect(narrative).toContain("[[accrual_basis|発生主義]]");
  expect(narrative).toContain("今年の分を書き忘れても[[net_income|当期純利益]]は変わりません");
});
