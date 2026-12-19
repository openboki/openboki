import { writeSync } from "node:fs";
import { units } from "#content";
import { expect, it } from "vitest";
import { coverageFindings } from "../../src/lib/answer-coverage";
import { unitAccountList, unitsOfTopic } from "../../src/lib/content";
import { computeBalances } from "../../src/lib/ledger";
import { givenAwayAnswers, namedInTransaction, negativeBalances, openingGaps, successMismatches, unitEntries } from "../../src/lib/unit-review";

// UNIT=<単元ID>(カンマ区切り)で対象を絞る。指定が無ければ全単元
// vitestは通ったテストのconsole.logを出さないことがあるので、標準出力へ直接書く
const out = (text: string) => writeSync(1, text + "\n");

const only = process.env.UNIT ? process.env.UNIT.split(",") : undefined;

it("誤答の網羅", () => {
  if (only) for (const id of only) expect(units.some((u) => u.id === id), `単元${id}がありません`).toBe(true);
  const all = coverageFindings(units, (u) => new Map(unitAccountList(u.scenario.accounts).map((a) => [a.id, a])), only);
  // 前提の単元から持ってきた仕訳の取り違えは、取引の文脈が違って当てはまらないことがある。参考として出し、失敗には数えない
  const advisory = (f: (typeof all)[number]) => f.scope === "requires" && f.type !== "classify";
  const print = (title: string, fs: typeof all) => {
    const lines = [...Map.groupBy(fs, (f) => f.unit)].flatMap(([unit, list]) => [
      `\n${unit}(${list.length}件)`,
      ...list.map((f) => `  ステップ${f.step} ${f.type}: ${f.wrong}\n    出た文: ${f.feedback}\n    ${f.source}では誤解${f.expected}が付く`),
    ]);
    out(`\n== ${title}: ${fs.length}件 ==${lines.join("\n")}`);
  };
  const targets = units.filter((u) => !only || only.includes(u.id));
  const accountsOf = (u: (typeof units)[number]) => new Map(unitAccountList(u.scenario.accounts).map((a) => [a.id, a]));
  const given = targets.flatMap((u) => givenAwayAnswers(u, accountsOf(u)));
  out(`\n== 参考(本文が正解の科目を側と一緒に書いている記帳。写すだけで解けないかを確かめる): ${given.length}件 ==\n${given.map((g) => `  ${g.unit} ステップ${g.step}: ${g.lines.join("、")}`).join("\n")}`);
  const named = targets.flatMap((u) => namedInTransaction(u, accountsOf(u)));
  out(`\n== 参考(取引文が正解の科目名をすべて書いている記帳。決めるのが左右だけになっていないかを確かめる): ${named.length}件 ==\n${named.map((g) => `  ${g.unit} ステップ${g.step}: ${g.lines.join("、")}`).join("\n")}`);
  const gaps = targets.flatMap((u) => {
    const siblings = unitsOfTopic(u.topic);
    const prev = siblings[siblings.findIndex((x) => x.id === u.id) - 1];
    const list = prev ? openingGaps(prev, u, accountsOf(u)).filter((g) => !g.explained) : [];
    return list.length ? [`  ${u.id}(前の単元 ${prev.id})\n${list.map((g) => `    ${(accountsOf(u).get(g.account) ?? accountsOf(prev).get(g.account))?.name ?? g.account}: 前の終わり${g.before.toLocaleString("ja-JP")} → 開始${g.opening.toLocaleString("ja-JP")}`).join("\n")}`] : [];
  });
  out(`\n== 参考(前の単元の終わりと開始残高の差のうち、最初のステップの本文に金額が出てこないもの): ${gaps.length}単元 ==\n${gaps.join("\n")}`);
  const yen = (n: number) => n.toLocaleString("ja-JP");
  const negative = targets.flatMap((u) => negativeBalances(u, accountsOf(u)).map((n) => `  ${u.id} ステップ${n.step}: ${accountsOf(u).get(n.account)?.name ?? n.account}の残高が増える側と逆(${yen(n.balance)})`));
  out(`\n== 参考(残高が増える側と逆になる科目。開始残高の入れ忘れや、記帳されない前提の取引が無いかを確かめる): ${negative.length}件 ==\n${negative.join("\n")}`);
  const mismatched = targets.flatMap((u) => successMismatches(u, accountsOf(u)).map((m) => `  ${u.id} ステップ${m.step}: 正解文は${accountsOf(u).get(m.account)?.name ?? m.account}${yen(m.written)}、結果の表は${yen(m.balance)}`));
  out(`\n== 参考(正解文が科目名の直後に書く金額が、その時点の残高とも動いた金額とも合わない): ${mismatched.length}件 ==\n${mismatched.join("\n")}`);
  // 次の単元の開始残高にそのまま写せるよう、指定した単元を解き終えたときの残高を出す
  if (only) {
    for (const u of targets) {
      const accounts = accountsOf(u);
      const lines = [...computeBalances(u.scenario.opening, unitEntries(u), accounts)]
        .filter(([, amount]) => amount !== 0)
        // 評価勘定は残高を負で持つ。開始残高は科目自体が増える側の金額で書くので、符号を戻す
        .map(([id, amount]) => `    - { account: ${id}, amount: ${accounts.get(id)?.contra ? -amount : amount} }  # ${accounts.get(id)?.name ?? id}`);
      out(`\n== ${u.id}を解き終えたときの残高 ==\n${lines.join("\n")}`);
    }
  }
  const findings = all.filter((f) => !advisory(f));
  print("参考(前提の単元で誤解が付く取り違え。この取引に当てはまるものだけ足す)", all.filter(advisory));
  print("誤答の網羅漏れ", findings);
  expect(findings.length, "誤解の付かない誤答があります。誤答パターンを足すか、付けない理由をno_misconceptionに書きます").toBe(0);
});
