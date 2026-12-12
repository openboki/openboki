import { describe, expect, it } from "vitest";
import { accountList } from "./content";
import { units } from "#content";

// Issue #710: 評価勘定(貸倒引当金・減価償却累計額)は右で増える。「借方 = 増える」の規則に従っても
// 費用も評価勘定も左に来て貸借逆にはならないので、評価勘定を含む仕訳の貸借逆に debit_means_increase を当てると
// 見方「資産は借方で増える」が本文と食い違い、逆に書いた理由を補強してしまう
describe("評価勘定を含む仕訳の貸借逆の誤解", () => {
  const contra = new Set(accountList.filter((a) => a.contra).map((a) => a.id));
  const targets = units.flatMap((u) =>
    u.steps.flatMap((s, i) => {
      const t = s.task;
      if (t.type !== "post") return [];
      const lines = [...t.answer.debit, ...t.answer.credit];
      return lines.some((l) => contra.has(l.account)) ? [{ id: `${u.id} step${i + 1}`, task: t }] : [];
    }),
  );

  it("評価勘定を正解に含む post 課題がある", () => {
    expect(targets.length).toBeGreaterThan(0);
  });

  it.each(targets)("$id: 誤答パターンに debit_means_increase を使わない", ({ task }) => {
    const bad = task.wrong_patterns.filter((p) => p.misconception === "debit_means_increase").map((p) => JSON.stringify(p.match));
    expect(bad).toEqual([]);
  });
});
