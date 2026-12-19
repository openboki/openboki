import type { Unit } from "#content";
import { describe, expect, it } from "vitest";
import type { AccountInfo } from "./accounting";
import { accountMap } from "./content";
import { givenAwayAnswers, openingGaps } from "./unit-review";

const accounts = accountMap as ReadonlyMap<string, AccountInfo>;
const entry = { debit: [{ account: "purchases", amount: 40000 }], credit: [{ account: "accounts_payable", amount: 40000 }] };
function unit(id: string, steps: { narrative: string; task: unknown }[], opening: { account: string; amount: number }[] = []): Unit {
  return { id, scenario: { accounts: [], opening }, steps } as unknown as Unit;
}
const post = (narrative: string) => ({ narrative, task: { type: "post", answer: entry } });

describe("givenAwayAnswers", () => {
  it("本文が左右と科目をすべて書いている記帳を挙げる", () => {
    const u = unit("a/one", [post("左に[[purchases|仕入]]40,000、右に買掛金40,000と入れましょう。")]);
    expect(givenAwayAnswers(u, accounts)).toEqual([{ unit: "a/one", step: 1, lines: ["左に仕入", "右に買掛金"] }]);
  });

  it("片側しか書いていない本文と、側を言わずに科目を出す本文は挙げない", () => {
    expect(givenAwayAnswers(unit("a/one", [post("増えた費用は左に書きます。仕入と買掛金のどちらでしょう。")]), accounts)).toEqual([]);
    expect(givenAwayAnswers(unit("a/one", [post("仕入れた代金は、後で払う買掛金になります。")]), accounts)).toEqual([]);
  });
});

describe("openingGaps", () => {
  const prev = unit("a/one", [{ narrative: "", task: { type: "post", answer: entry } }], [{ account: "cash", amount: 100000 }]);
  const opening = [{ account: "cash", amount: 50000 }, { account: "purchases", amount: 40000 }, { account: "accounts_payable", amount: 40000 }, { account: "rent_expense", amount: 50000 }];

  it("前の単元の終わりと違う科目を挙げ、冒頭に金額が出ていれば説明済みにする", () => {
    const gaps = openingGaps(prev, unit("a/two", [{ narrative: "先月末に家賃50,000円を現金で払いました。", task: { type: "observe" } }], opening), accounts);
    expect(gaps).toEqual([
      { account: "cash", before: 100000, opening: 50000, explained: true },
      { account: "rent_expense", before: 0, opening: 50000, explained: true },
    ]);
  });

  it("冒頭に金額が無ければ説明なしにする", () => {
    const gaps = openingGaps(prev, unit("a/two", [{ narrative: "今月が始まります。", task: { type: "observe" } }], opening), accounts);
    expect(gaps.map((g) => g.explained)).toEqual([false, false]);
  });
});
