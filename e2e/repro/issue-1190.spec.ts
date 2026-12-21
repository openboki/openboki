import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

// Issue #1190: #911で貸したお金、借りたお金の最後の課題を借入金100,000の返済(支払利息1,000)に替えたのに、
// 3級パスで次に来る商品以外の後払いと手付金と、その後ろの3単元の開始残高が旧ステップの終わりのままで、
// 返したはずの借入金100,000と普通預金101,000が戻り、支払利息が1,000少なく始まっていた。
// 前の単元を正解どおりに解き終えた残高を期首と各ステップの正解の仕訳から計算し、次の単元の開始残高と比べる
type Line = { account: string; amount: number };
type Entry = { debit: Line[]; credit: Line[] };
type Step = { task: { type: string; answer?: Entry | number; entry?: Entry; entries?: Entry[] } };
type Unit = { id: string; scenario: { opening: Line[] }; steps: Step[] };

const units: Unit[] = JSON.parse(readFileSync(".velite/units.json", "utf8"));
const accounts: { id: string; element: string; contra: boolean }[] = JSON.parse(readFileSync(".velite/accounts.json", "utf8")).accounts;
const creditNormal = new Set(
  accounts.filter((a) => ["liability", "equity", "revenue"].includes(a.element) !== a.contra).map((a) => a.id),
);

const unit = (id: string) => units.find((u) => u.id === `receivables-and-payables/${id}`)!;

// 正解の仕訳(post)、予想の取引(predict)、観察のentries(observe)を順に記帳した終わりの残高
function endOf(u: Unit) {
  const bal: Record<string, number> = Object.fromEntries(u.scenario.opening.map((o) => [o.account, o.amount]));
  const entries = u.steps.flatMap((s) => {
    const a = s.task.answer;
    if (a && typeof a === "object" && "debit" in a) return [a];
    if (s.task.entry) return [s.task.entry];
    return s.task.entries ?? [];
  });
  for (const e of entries) {
    for (const [side, sign] of [["debit", 1], ["credit", -1]] as const) {
      for (const l of e[side]) bal[l.account] = (bal[l.account] ?? 0) + sign * l.amount * (creditNormal.has(l.account) ? -1 : 1);
    }
  }
  return bal;
}

const opening = (u: Unit) => Object.fromEntries(u.scenario.opening.map((o) => [o.account, o.amount]));

// 3級パスの債権・債務の並び
const chain = ["loans", "other-receivables-and-payables", "temporary-and-deposits", "promissory-notes", "electronic-records"];

for (let i = 1; i < chain.length; i++) {
  test(`${chain[i]}の開始残高の普通預金・借入金・支払利息が、${chain[i - 1]}の終わりと一致する`, () => {
    const end = endOf(unit(chain[i - 1]));
    const open = opening(unit(chain[i]));
    for (const id of ["bank_deposit", "loans_payable", "interest_expense"]) expect(open[id], id).toBe(end[id]);
  });
}

test("負債の合計を前の単元の終わりの借入金100,000で数えた値が正解になる", () => {
  const liabilities = (u: Unit, stepIndex: number) =>
    u.steps[stepIndex].task.answer as number;
  // 商品以外の後払いと手付金 ステップ7: 借入金100,000 + 未払金80,000 + 買掛金30,000 + 前受金5,000
  expect(liabilities(unit("other-receivables-and-payables"), 6)).toBe(215000);
  // 約束を紙にする ステップ3: 支払手形30,000 + 未払金80,000 + 借入金100,000
  expect(liabilities(unit("promissory-notes"), 2)).toBe(210000);
});
