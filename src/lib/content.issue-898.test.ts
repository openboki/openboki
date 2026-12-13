import { describe, expect, it } from "vitest";
import { unitMap } from "./content";
import { gradePost } from "./grading";

// Issue #898: もうけを移す振替の相手を人名勘定にしたとき、ステップ6のジョヴァンニ(#794)以外の形に誤解が付かず汎用文だけが出ていた。
// ステップ3で「ニッコロは右」と覚えた直後の学習者が、ステップ6でも右にニッコロを書く形と、ステップ8で元手の代わりに人のページへ移す形
const postTask = (prefix: string) => {
  const t = unitMap
    .get("birth-of-double-entry/venetian-method-and-pacioli")!
    .steps.map((s) => s.task)
    .find((t) => t.type === "post" && t.transaction.startsWith(prefix));
  if (t?.type !== "post") throw new Error(`${prefix}のpostが見つからない`);
  return t;
};

describe("ヴェネツィア式とパチョーリ ステップ6", () => {
  const task = postTask("絹の口のもうけ");

  it("左絹30・右ニッコロ30は、人名勘定の相手違いと説明する", () => {
    const result = gradePost(task, { debit: [{ account: "cloth_venture", amount: 30 }], credit: [{ account: "niccolo", amount: 30 }] });
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("personal_account_wrong_party");
    expect(result.feedback).toContain("利益と損失");
  });

  it("左ニッコロ30・右利益と損失30も、人名勘定の相手違いと説明する", () => {
    const result = gradePost(task, { debit: [{ account: "niccolo", amount: 30 }], credit: [{ account: "profit_and_loss", amount: 30 }] });
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("personal_account_wrong_party");
    expect(result.feedback).toContain("絹(フランドル航海)");
  });
});

describe("ヴェネツィア式とパチョーリ ステップ8", () => {
  const task = postTask("今年の利益と損失の残り");

  it.each([
    ["giovanni", "ジョヴァンニ"],
    ["niccolo", "ニッコロ"],
  ])("左利益と損失20・右%s 20は、人名勘定の相手違いと説明する", (account, name) => {
    const result = gradePost(task, { debit: [{ account: "profit_and_loss", amount: 20 }], credit: [{ account, amount: 20 }] });
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("personal_account_wrong_party");
    expect(result.feedback).toContain(name);
    expect(result.feedback).toContain("元手");
  });

  it.each([
    ["giovanni", "ジョヴァンニ"],
    ["niccolo", "ニッコロ"],
  ])("左%s 20・右元手20も、人名勘定の相手違いと説明する", (account, name) => {
    const result = gradePost(task, { debit: [{ account, amount: 20 }], credit: [{ account: "owner_capital", amount: 20 }] });
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("personal_account_wrong_party");
    expect(result.feedback).toContain(name);
    expect(result.feedback).toContain("利益と損失");
  });

  it("金額が30の人名勘定は、先に今年のもうけの誤解を返す", () => {
    const result = gradePost(task, { debit: [{ account: "profit_and_loss", amount: 30 }], credit: [{ account: "giovanni", amount: 30 }] });
    expect(result.misconception).toBe("year_profit_ignores_loss");
  });
});
