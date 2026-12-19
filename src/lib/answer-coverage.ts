import type { Unit } from "#content";
import type { AccountInfo, JournalEntry } from "./accounting";
import { type Task, type TaskOf, gradeDebug, gradePost } from "./grading";

// 誤答の網羅検査(make unit-check)。ほかのステップや単元では誤解が付く取り違えを、
// 同じ科目を使う課題に当て、汎用文に落ちるものを挙げる。採点と同じ純粋関数だけで調べる

type Side = "debit" | "credit";
const SIDES: readonly Side[] = ["debit", "credit"];
type EntryTask = TaskOf<"post"> | TaskOf<"debug">;

export interface CoverageFinding {
  unit: string;
  /** 1始まりのステップ番号 */
  step: number;
  type: Task["type"];
  /** 当てた誤答 */
  wrong: string;
  /** その誤答に出た文 */
  feedback: string;
  /** ほかの課題で同じ取り違えに付いている誤解 */
  expected: string;
  /** その誤解を付けている課題(単元#ステップ) */
  source: string;
  /** 取り違えの出どころ。task: 同じ課題のパターン、unit: 同じ単元の別のステップ、requires: 前提の単元 */
  scope: "task" | "unit" | "requires";
}

interface Confusion {
  side: Side;
  correct: string;
  wrong: string;
  misconception: string;
  source: string;
  unit: string;
}

function isEntryTask(task: Task): task is EntryTask {
  return task.type === "post" || task.type === "debug";
}

function answersOf(task: EntryTask): JournalEntry[] {
  return task.type === "post" ? [task.answer, ...task.alternatives] : [task.answer.entry];
}

function swap(entry: JournalEntry): JournalEntry {
  return { debit: entry.credit, credit: entry.debit };
}

/** 誤答パターンが名指しする科目のうち、正解に無いものを「正解の科目 → 書いた科目」の対にする。置き換わった科目が1つに決まるパターンだけ使う */
function confusionsOf(task: EntryTask, unit: string, source: string): Confusion[] {
  const answer = answersOf(task)[0];
  return task.wrong_patterns.flatMap((p) => {
    if (!p.misconception || "index" in p.match) return [];
    const match = p.match;
    const other = (side: Side) => (side === "debit" ? "credit" : "debit");
    // 正解の反対側の科目を名指しするパターンは貸借逆との組み合わせで、科目の取り違えの対にならない
    if (SIDES.some((side) => match[side]?.some((w) => answer[other(side)].some((l) => l.account === w.account)))) return [];
    return SIDES.flatMap((side) => {
      const named = (match[side] ?? []).flatMap((w) => w.account ?? []);
      const added = named.filter((a) => !answer[side].some((l) => l.account === a));
      const displaced = answer[side].filter((l) => !named.includes(l.account));
      if (added.length !== 1 || displaced.length !== 1) return [];
      return [{ side, correct: displaced[0].account, wrong: added[0], misconception: p.misconception!, source, unit }];
    });
  });
}

/** 前提の単元(前提の前提も含む)のID */
function requiredUnits(unit: Unit, unitMap: ReadonlyMap<string, Unit>, ids = new Set<string>()): Set<string> {
  for (const id of unit.requires) {
    if (ids.has(id)) continue;
    ids.add(id);
    requiredUnits(unitMap.get(id)!, unitMap, ids);
  }
  return ids;
}

function grade(task: EntryTask, entry: JournalEntry, accounts: ReadonlyMap<string, AccountInfo>, kind: Unit["kind"]) {
  return task.type === "post" ? gradePost(task, entry, accounts, kind) : gradeDebug(task, { index: task.answer.index, entry }, accounts, kind);
}

/** 誤答パターンに当たったか。誤解IDの無いパターン(no_misconception)も、書き手が判断した結果なので当たりに数える */
function covered(task: EntryTask, r: { misconception?: string; feedback: string }): boolean {
  return r.misconception !== undefined || task.wrong_patterns.some((p) => p.feedback === r.feedback);
}

/**
 * 誤答の網羅漏れを挙げる。
 * - 仕訳(post / debug): 同じ課題が持つ科目の取り違えを貸借逆にした形と、同じ単元・前提の単元で誤解が付く科目の取り違え
 * - 仕分け(classify): ほかの課題で誤解が付く「科目 → 箱」
 * accountsOfは単元ごとの科目表(全体マスタ + 単元限定の科目)
 */
export function coverageFindings(units: readonly Unit[], accountsOf: (unit: Unit) => ReadonlyMap<string, AccountInfo>, only?: readonly string[]): CoverageFinding[] {
  const unitMap = new Map(units.map((u) => [u.id, u]));
  const confusions: Confusion[] = [];
  const boxes = new Map<string, { misconception: string; source: string }>();
  for (const u of units) {
    u.steps.forEach(({ task }, i) => {
      const source = `${u.id}#${i + 1}`;
      if (isEntryTask(task)) confusions.push(...confusionsOf(task, u.id, source));
      // labelsつきの箱は単元ごとに意味が違うので、5要素の箱だけを横断で比べる
      if (task.type === "classify" && !task.labels) {
        for (const [item, byBox] of Object.entries(task.misconceptions)) {
          for (const [box, misconception] of Object.entries(byBox)) {
            if (!boxes.has(`${item}>${box}`)) boxes.set(`${item}>${box}`, { misconception, source });
          }
        }
      }
    });
  }

  const findings: CoverageFinding[] = [];
  for (const u of units) {
    if (only && !only.includes(u.id)) continue;
    const accounts = accountsOf(u);
    const requires = requiredUnits(u, unitMap);
    const name = (id: string) => accounts.get(id)?.name ?? id;
    const show = (e: JournalEntry) => SIDES.map((s) => e[s].map((l) => `${name(l.account)} ${l.amount.toLocaleString("ja-JP")}`).join("、")).join(" / ");
    u.steps.forEach(({ task }, i) => {
      if (task.type === "classify" && !task.labels) {
        for (const item of task.accounts ?? []) {
          for (const box of ["asset", "liability", "equity", "revenue", "expense"]) {
            const hit = boxes.get(`${item}>${box}`);
            if (!hit || box === accounts.get(item)?.element || task.misconceptions[item]?.[box]) continue;
            findings.push({ unit: u.id, step: i + 1, type: task.type, wrong: `${name(item)}を${box}の箱へ`, feedback: "(科目の説明だけ)", expected: hit.misconception, source: hit.source, scope: hit.source.startsWith(`${u.id}#`) ? "unit" : "requires" });
          }
        }
      }
      if (!isEntryTask(task)) return;
      const answer = answersOf(task)[0];
      const source = `${u.id}#${i + 1}`;
      const tried = new Set<string>();
      for (const c of confusions) {
        const scope = c.source === source ? "task" : c.unit === u.id ? "unit" : requires.has(c.unit) ? "requires" : undefined;
        // 単元限定の科目(歴史の人名勘定など)は、その単元の科目表に無ければ当てない
        if (!scope || !accounts.has(c.wrong)) continue;
        if (!answer[c.side].some((l) => l.account === c.correct) || SIDES.some((side) => answer[side].some((l) => l.account === c.wrong))) continue;
        const replaced: JournalEntry = { ...answer, [c.side]: answer[c.side].map((l) => (l.account === c.correct ? { ...l, account: c.wrong } : l)) };
        // 貸借逆との組み合わせは、同じ課題が持つ取り違えにだけ当てる。ほかの課題の取り違えまで逆にすると、文脈の違う誤答が増える
        const variants = scope === "task" ? ([["貸借逆 + ", swap(replaced)]] as const) : ([["", replaced]] as const);
        for (const [label, entry] of variants) {
          const key = label + show(replaced);
          if (tried.has(key)) continue;
          tried.add(key);
          const r = grade(task, entry, accounts, u.kind);
          if (r.correct || covered(task, r)) continue;
          findings.push({ unit: u.id, step: i + 1, type: task.type, wrong: key, feedback: r.feedback, expected: c.misconception, source: c.source, scope });
        }
      }
    });
  }
  return findings;
}
