import { describe, expect, it, vi } from "vitest";
import { initialPosted } from "@/components/ide/ide-shell";
import { computeBalances } from "@/lib/ledger";
import type { AccountInfo } from "@/lib/accounting";
import type { Task } from "@/lib/grading";

// progressは読み込み時にSupabaseのクライアントを作る。この検査は保存を通らない
vi.mock("@/lib/progress", () => ({}));

// 最初のステップのobserveに書いた仕訳は、画面を開いた時点で帳簿に載る(Issue #1166)
const purchase = { memo: "掛けで仕入れた", debit: [{ account: "purchases", amount: 45000 }], credit: [{ account: "accounts_payable", amount: 45000 }] };
const steps = [{ title: "仕入れ", task: { type: "observe", entries: [purchase] } as unknown as Task }];

const accounts = new Map<string, AccountInfo>([
  ["cash", { id: "cash", name: "現金", element: "asset" } as AccountInfo],
  ["purchases", { id: "purchases", name: "仕入", element: "expense" } as AccountInfo],
  ["accounts_payable", { id: "accounts_payable", name: "買掛金", element: "liability" } as AccountInfo],
]);

describe("Issue #1166 最初のステップのobserveの仕訳", () => {
  it("単元を開いた時点で記帳されている", () => {
    expect(initialPosted(steps)).toEqual([{ step: 0, memo: "掛けで仕入れた", entry: purchase }]);
  });

  it("あとのステップで買掛金を払っても、買掛金はマイナスにならない", () => {
    const payment = { debit: [{ account: "accounts_payable", amount: 45000 }], credit: [{ account: "cash", amount: 45000 }] };
    const entries = [...initialPosted(steps).map((p) => p.entry), payment];
    const balances = computeBalances([{ account: "cash", amount: 100000 }], entries, accounts);
    expect(balances.get("accounts_payable") ?? 0).toBe(0);
  });
});
