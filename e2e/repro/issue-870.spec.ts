import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

// Issue #870: 期中の売却のふりかえり(ステップ8)が「今年の分を書き忘れても費用の合計は変わりません」と言い切っていた。
// マシン(売却損)では成り立つが、スクーター(売却益)では費用54,000が42,000に変わる。変わらないのは当期純利益
const unit = JSON.parse(readFileSync(".velite/units.json", "utf8")).find((u: { id: string }) => u.id === "depreciation/sale-during-period");
const review = unit.steps.find((s: { title: string }) => s.title === "ふりかえり");

test("期中の売却のふりかえりが、売却益の場合に成り立たない「費用の合計は変わりません」を書かない", () => {
  expect(unit.body).not.toContain("今年の分を書き忘れても費用の合計は変わりません");
});

test("ふりかえりは、今年の分を書き忘れても変わらないのが当期純利益だと書く(ステップ8)", () => {
  expect(review.narrative).toContain("今年の分を書き忘れても[[net_income|当期純利益]]は変わりません");
});
