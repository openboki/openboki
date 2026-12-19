import type { Unit } from "#content";
import type { AccountInfo, JournalEntry } from "./accounting";
import { computeBalances } from "./ledger";

// make unit-checkが参考として出す検査。どちらも書き手の判断が要るので、挙げるだけで失敗にはしない

type Side = "debit" | "credit";
const SIDE_WORDS: Record<string, Side> = { 左: "debit", 借方: "debit", 右: "credit", 貸方: "credit" };

export interface GivenAway {
  unit: string;
  /** 1始まりのステップ番号 */
  step: number;
  /** 本文が側と一緒に書いている正解の行 */
  lines: string[];
}

/**
 * 記帳の課題で、本文が正解の科目をすべて側(左・右、借方・貸方)と一緒に書いているステップ。
 * 学習者は写すだけで解ける。最初の例として見せる場合もあるので、意図したものかを書き手が確かめる
 */
export function givenAwayAnswers(unit: Unit, accounts: ReadonlyMap<string, AccountInfo>): GivenAway[] {
  return unit.steps.flatMap((s, i) => {
    if (s.task.type !== "post") return [];
    // 側の言葉から次の側の言葉までを、その側の話とみなす
    const spans = s.narrative.split(/(左|借方|右|貸方)/);
    const told = (side: Side, id: string) => {
      const name = accounts.get(id)?.name ?? id;
      return spans.some((text, j) => j >= 2 && SIDE_WORDS[spans[j - 1]] === side && (text.includes(name) || text.includes(`[[${id}`)));
    };
    const lines = (["debit", "credit"] as const).flatMap((side) => s.task.type === "post" ? s.task.answer[side].map((l) => ({ side, id: l.account })) : []);
    if (!lines.every((l) => told(l.side, l.id))) return [];
    return [{ unit: unit.id, step: i + 1, lines: lines.map((l) => `${l.side === "debit" ? "左" : "右"}に${accounts.get(l.id)?.name ?? l.id}`) }];
  });
}

/** その単元を最後まで解いたときの帳簿の仕訳。IDEが途中から再開するときの復元と同じ数え方 */
export function unitEntries(unit: Unit): JournalEntry[] {
  return unit.steps.flatMap(({ task: t }) => {
    if (t.type === "observe") return t.entries;
    if (t.type === "post") return [t.answer];
    if (t.type === "predict") return [t.entry];
    if (t.type === "debug") return t.entries.map((e, i) => (i === t.answer.index ? t.answer.entry : e));
    return [];
  });
}

export interface OpeningGap {
  account: string;
  /** 前の単元を解き終えたときの残高 */
  before: number;
  /** この単元の開始残高 */
  opening: number;
  /** 差か開始残高の金額が、最初のステップの本文に出ているか */
  explained: boolean;
}

/**
 * 同じテーマの前の単元の終わりの残高と、この単元の開始残高の差。
 * 単元の間で時間が進むことはあるが、学習者には結果の表が断りなく変わって見えるので、冒頭で触れているかを見る
 */
export function openingGaps(prev: Unit, unit: Unit, accounts: ReadonlyMap<string, AccountInfo>): OpeningGap[] {
  const before = computeBalances(prev.scenario.opening, unitEntries(prev), accounts);
  const opening = computeBalances(unit.scenario.opening, [], accounts);
  const intro = unit.steps[0]?.narrative ?? "";
  const mentions = (n: number) => intro.includes(Math.abs(n).toLocaleString("ja-JP"));
  return [...new Set([...before.keys(), ...opening.keys()])].flatMap((account) => {
    const b = before.get(account) ?? 0;
    const o = opening.get(account) ?? 0;
    return b === o ? [] : [{ account, before: b, opening: o, explained: mentions(o - b) || (o !== 0 && mentions(o)) }];
  });
}
