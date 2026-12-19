import { units } from "#content";
import { expect, it } from "vitest";
import { coverageFindings } from "../../src/lib/answer-coverage";
import { unitAccountList } from "../../src/lib/content";

// UNIT=<単元ID>(カンマ区切り)で対象を絞る。指定が無ければ全単元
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
    console.log(`\n== ${title}: ${fs.length}件 ==${lines.join("\n")}`);
  };
  const findings = all.filter((f) => !advisory(f));
  print("参考(前提の単元で誤解が付く取り違え。この取引に当てはまるものだけ足す)", all.filter(advisory));
  print("誤答の網羅漏れ", findings);
  expect(findings.length, "誤解の付かない誤答があります。誤答パターンを足すか、付けない理由をno_misconceptionに書きます").toBe(0);
});
