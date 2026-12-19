import type { Unit } from "#content";
import { describe, expect, it } from "vitest";
import type { AccountInfo } from "./accounting";
import { accountMap } from "./content";
import { givenAwayAnswers, namedInTransaction, negativeBalances, openingGaps, successMismatches } from "./unit-review";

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

describe("negativeBalances", () => {
  const pay = { debit: [{ account: "accounts_payable", amount: 45000 }], credit: [{ account: "checking_account", amount: 45000 }] };
  const step = (answer: unknown) => ({ narrative: "", task: { type: "post", answer } });

  it("開始残高に無い買掛金を消すと、初めてマイナスになったステップを挙げる", () => {
    // 1つ目で掛けの仕入40,000、2つ目と3つ目で45,000ずつ払う
    const u = unit("a/one", [step(entry), step(pay), step(pay)], [{ account: "checking_account", amount: 100000 }]);
    expect(negativeBalances(u, accounts)).toEqual([{ step: 2, account: "accounts_payable", balance: -5000 }]);
  });

  it("評価勘定は貸方に残るのが正常で、仮勘定はどちらの側でも挙げない", () => {
    const dep = { debit: [{ account: "depreciation_expense", amount: 50000 }], credit: [{ account: "accumulated_depreciation_equipment", amount: 50000 }] };
    const short = { debit: [{ account: "cash", amount: 1000 }], credit: [{ account: "cash_over_and_short", amount: 1000 }] };
    expect(negativeBalances(unit("a/one", [step(dep), step(short)], [{ account: "equipment", amount: 600000 }]), accounts)).toEqual([]);
  });
});

describe("successMismatches", () => {
  const pay = { debit: [{ account: "accounts_payable", amount: 40000 }], credit: [{ account: "checking_account", amount: 40000 }] };
  const opening = [{ account: "checking_account", amount: 100000 }, { account: "accounts_payable", amount: 40000 }];
  const step = (success: string) => ({ narrative: "", task: { type: "post", answer: pay, success } });

  it("正解文の金額が結果の表と違うと挙げる", () => {
    const u = unit("a/one", [step("買掛金が消え、当座預金が65,000に減りました。")], opening);
    expect(successMismatches(u, accounts)).toEqual([{ step: 1, account: "checking_account", written: 65000, balance: 60000 }]);
  });

  it("その時点の残高、動く前の残高、動いた金額は挙げない", () => {
    const u = unit("a/one", [step("買掛金40,000が消え、当座預金が100,000から60,000に減りました。")], opening);
    expect(successMismatches(u, accounts)).toEqual([]);
  });
});

describe("namedInTransaction", () => {
  const step = (transaction: string) => ({ narrative: "", task: { type: "post", transaction, answer: entry } });

  it("取引文が正解の科目名をすべて書いている記帳を挙げ、片方だけなら挙げない", () => {
    const u = unit("a/one", [step("買掛金40,000円で仕入を記録した"), step("問屋から豆を仕入れ、代金は月末に払う")]);
    expect(namedInTransaction(u, accounts)).toEqual([{ unit: "a/one", step: 1, lines: ["仕入", "買掛金"] }]);
  });
});
