import { units } from "#content";
import { describe, expect, it } from "vitest";
import type { AccountInfo } from "./accounting";
import { coverageFindings } from "./answer-coverage";
import { unitAccountList } from "./content";
import { gradeClassify, gradePost } from "./grading";

// make unit-checkが挙げた網羅漏れ5件。同じ科目を同じ箱・同じ側に書いても、単元によって誤解が出たり出なかったりした(Issue #1142)
const unitOf = (id: string) => units.find((u) => u.id === id)!;
const accountsOf = (u: (typeof units)[number]) => new Map(unitAccountList(u.scenario.accounts).map((a) => [a.id, a])) as ReadonlyMap<string, AccountInfo>;
const TARGETS = ["depreciation/what-is-depreciation", "merchandise/returns-and-costs", "receivables-and-payables/other-receivables-and-payables"];

describe("誤答の網羅漏れ(Issue #1142)", () => {
  it("3単元に、ほかの課題では誤解が付く取り違えの漏れが無い", () => {
    // report.tsと同じく、前提の単元から持ってきた仕訳の取り違えは参考扱いで数えない
    const findings = coverageFindings(units, accountsOf, TARGETS).filter((f) => !(f.scope === "requires" && f.type !== "classify"));
    expect(findings).toEqual([]);
  });

  it("減価償却とは何か ステップ6: 備品を費用、借入金を純資産・収益に入れると誤解が付く", () => {
    const unit = unitOf("depreciation/what-is-depreciation");
    const task = unit.steps[5].task;
    if (task?.type !== "classify") throw new Error("ステップ6はclassifyのはず");
    const accounts = accountsOf(unit);
    const placed = (item: string, box: string) => gradeClassify(task, { [item]: box }, accounts).wrong.find((w) => w.account === item)?.misconception;
    expect(placed("equipment", "expense")).toBe("expense_at_payment");
    expect(placed("loans_payable", "equity")).toBe("capital_loan_confused");
    expect(placed("loans_payable", "revenue")).toBe("revenue_equals_cash_in");
  });

  it("返品と運賃 ステップ7: 返した分を右の繰越商品に書くと、同じ単元のステップ3と同じ誤解が付く", () => {
    const unit = unitOf("merchandise/returns-and-costs");
    const task = unit.steps[6].task;
    if (task?.type !== "post") throw new Error("ステップ7はpostのはず");
    const r = gradePost(
      task,
      {
        debit: [
          { account: "purchases", amount: 20800 },
          { account: "accounts_payable", amount: 4000 },
        ],
        credit: [
          { account: "accounts_payable", amount: 20000 },
          { account: "cash", amount: 800 },
          { account: "merchandise_inventory", amount: 4000 },
        ],
      },
      accountsOf(unit),
    );
    expect(r.misconception).toBe("purchase_is_asset");
    expect(r.feedback).toContain("仕入");
  });

  it("手付金を払う ステップ4: 右を買掛金にした形は、貸借逆でも汎用文に落ちない", () => {
    const unit = unitOf("receivables-and-payables/other-receivables-and-payables");
    const task = unit.steps[3].task;
    if (task?.type !== "post") throw new Error("ステップ4はpostのはず");
    const accounts = accountsOf(unit);
    const straight = gradePost(task, { debit: [{ account: "advance_payment", amount: 10000 }], credit: [{ account: "accounts_payable", amount: 10000 }] }, accounts);
    expect(straight.feedback).toContain("現金");
    expect(straight.feedback).not.toContain("まだ合っていません");
    const swapped = gradePost(task, { debit: [{ account: "accounts_payable", amount: 10000 }], credit: [{ account: "advance_payment", amount: 10000 }] }, accounts);
    expect(swapped.feedback).toContain("向き");
    expect(swapped.feedback).not.toContain("まだ合っていません");
  });
});
