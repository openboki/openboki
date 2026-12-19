import type { Unit } from "#content";
import { describe, expect, it } from "vitest";
import type { AccountInfo } from "./accounting";
import { coverageFindings } from "./answer-coverage";
import { accountMap } from "./content";

const accountsOf = () => accountMap as ReadonlyMap<string, AccountInfo>;
const line = (account: string) => ({ account, amount: 1000 });

function unit(id: string, tasks: unknown[], requires: string[] = []): Unit {
  return { id, kind: "lesson", requires, scenario: { accounts: [], opening: [] }, steps: tasks.map((task) => ({ task })) } as unknown as Unit;
}
function post(wrong_patterns: unknown[], answer = { debit: [line("purchases")], credit: [line("cash")] }) {
  return { type: "post", transaction: "", answer, alternatives: [], wrong_patterns };
}
const deposit = { match: { credit: [{ account: "bank_deposit" }] }, misconception: "deposit_is_cash", feedback: "普通預金ではなく現金です。" };

describe("coverageFindings", () => {
  it("同じ課題の取り違えを貸借逆にした形は、採点が合成して説明するので挙げない(Issue #1125)", () => {
    expect(coverageFindings([unit("a/one", [post([deposit])])], accountsOf)).toEqual([]);
  });

  it("金額つきのパターンは貸借逆にした形に当たらないので、汎用文に落ちると挙げる", () => {
    const halved = { ...deposit, match: { credit: [{ account: "bank_deposit", amount: 500 }] } };
    const fs = coverageFindings([unit("a/one", [post([halved])])], accountsOf);
    expect(fs).toMatchObject([{ unit: "a/one", step: 1, scope: "task", expected: "deposit_is_cash" }]);
  });

  it("貸借逆との組み合わせにパターンがあれば挙げない", () => {
    const both = { match: { debit: [{ account: "bank_deposit" }], credit: [{ account: "purchases" }] }, misconception: "deposit_is_cash", feedback: "向きと科目の2つが違います。" };
    expect(coverageFindings([unit("a/one", [post([deposit, both])])], accountsOf)).toEqual([]);
  });

  it("同じ単元の別のステップで誤解が付く取り違えを挙げ、no_misconceptionのパターンがあれば挙げない", () => {
    const swapped = { match: { debit: [{ account: "bank_deposit" }], credit: [{ account: "purchases" }] }, no_misconception: "向きの誤り", feedback: "向きが逆です。" };
    const fs = coverageFindings([unit("a/one", [post([deposit, swapped]), post([])])], accountsOf);
    expect(fs).toMatchObject([{ step: 2, scope: "unit", source: "a/one#1" }]);
    const noted = { match: { credit: [{ account: "bank_deposit" }] }, no_misconception: "打ち間違い", feedback: "現金で払っています。" };
    expect(coverageFindings([unit("a/one", [post([deposit, swapped]), post([noted])])], accountsOf)).toEqual([]);
  });

  it("前提の単元の取り違えはscopeをrequiresにし、前提でない単元の取り違えは当てない", () => {
    const swapped = { match: { swapped: true }, misconception: "outflow_on_debit", feedback: "逆です。" };
    const first = unit("a/one", [post([deposit, { ...swapped, match: { debit: [{ account: "bank_deposit" }], credit: [{ account: "purchases" }] } }])]);
    expect(coverageFindings([first, unit("a/two", [post([])], ["a/one"])], accountsOf, ["a/two"])).toMatchObject([{ unit: "a/two", scope: "requires" }]);
    expect(coverageFindings([first, unit("a/two", [post([])])], accountsOf, ["a/two"])).toEqual([]);
  });

  it("仕分けで、ほかの課題では誤解が付く箱に誤解が無いと挙げる", () => {
    const classify = (misconceptions: unknown) => ({ type: "classify", accounts: ["purchases"], misconceptions });
    const fs = coverageFindings([unit("a/one", [classify({ purchases: { asset: "purchase_is_asset" } })]), unit("a/two", [classify({})])], accountsOf);
    expect(fs).toMatchObject([{ unit: "a/two", type: "classify", expected: "purchase_is_asset", source: "a/one#1" }]);
  });
});
