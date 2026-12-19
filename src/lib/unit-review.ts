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

/**
 * 記帳の課題で、取引文(transaction)が正解の科目名をすべて書いているステップ。
 * 本文が答えを伏せていても、取引文を読めば科目が決まり、学習者が決めるのは左右だけになる
 */
export function namedInTransaction(unit: Unit, accounts: ReadonlyMap<string, AccountInfo>): GivenAway[] {
  return unit.steps.flatMap((s, i) => {
    if (s.task.type !== "post") return [];
    const { transaction, answer } = s.task;
    const names = [...answer.debit, ...answer.credit].map((l) => accounts.get(l.account)?.name ?? l.account);
    return names.every((n) => transaction.includes(n)) ? [{ unit: unit.id, step: i + 1, lines: names }] : [];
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

export interface NegativeBalance {
  /** 1始まりのステップ番号 */
  step: number;
  account: string;
  balance: number;
}

/**
 * ステップを順に解いたとき、残高がマイナスになる科目。初めてマイナスになったステップだけを挙げる。
 * 開始残高に入れ忘れた科目を消す仕訳や、記帳されない前提の取引があると出る。当座借越のように意図したものもあるので、書き手が確かめる
 */
export function negativeBalances(unit: Unit, accounts: ReadonlyMap<string, AccountInfo>): NegativeBalance[] {
  const found = new Map<string, NegativeBalance>();
  const entries: JournalEntry[] = [];
  unit.steps.forEach((s, i) => {
    entries.push(...unitEntries({ ...unit, steps: [s] } as Unit));
    for (const [account, balance] of computeBalances(unit.scenario.opening, entries, accounts)) {
      const info = accounts.get(account);
      // 仮勘定と、5要素に収まらない口別の勘定は、どちらの側にも残高が出る
      // 評価勘定は残高を負で持つ(computeBalances)。増える側に残っているのが正常
      const wrongSide = info?.contra ? balance > 0 : balance < 0;
      if (!wrongSide || !info || info.temporary || info.mixed || found.has(account)) continue;
      found.set(account, { step: i + 1, account, balance });
    }
  });
  return [...found.values()];
}

export interface SuccessMismatch {
  /** 1始まりのステップ番号 */
  step: number;
  account: string;
  /** 正解文がその科目の直後に書いている金額 */
  written: number;
  /** そのステップを解いた時点の残高 */
  balance: number;
}

/**
 * 正解文(success)が科目名の直後に書いている金額のうち、その時点の残高とも、そのステップで動いた金額とも合わないもの。
 * 「当座預金が57,500に減りました」のような結果の表の読み上げが、表と食い違っていないかを見る
 */
export function successMismatches(unit: Unit, accounts: ReadonlyMap<string, AccountInfo>): SuccessMismatch[] {
  const entries: JournalEntry[] = [];
  const names = [...accounts.values()].sort((a, b) => b.name.length - a.name.length);
  return unit.steps.flatMap((s, i) => {
    const posted = unitEntries({ ...unit, steps: [s] } as Unit);
    // 「390から420に増えました」のように、動く前の残高を書く文もある
    const before = computeBalances(unit.scenario.opening, entries, accounts);
    entries.push(...posted);
    // 記帳の無いステップ(計算、仕分け)の正解文は、仮の数字や途中の計算を書くことがあるので見ない
    const success = posted.length > 0 && "success" in s.task ? (s.task.success ?? "") : "";
    const balances = computeBalances(unit.scenario.opening, entries, accounts);
    const moved = new Set(posted.flatMap((e) => [...e.debit, ...e.credit].map((l) => l.amount)));
    const out: SuccessMismatch[] = [];
    let rest = success;
    for (const a of names) {
      // 「科目名 + 助詞 + 金額」の形だけを拾う(「現金は1円も動いていない」は除く)。長い科目名から先に消し、「売掛金」の中の「売」などを拾い直さない
      const re = new RegExp(`${a.name}(?:が|は|も|を)?([0-9][0-9,]*)(?!円も)`, "g");
      for (const m of rest.matchAll(re)) {
        const written = Number(m[1].replace(/,/g, ""));
        const balance = Math.abs(balances.get(a.id) ?? 0);
        if (written !== balance && written !== Math.abs(before.get(a.id) ?? 0) && !moved.has(written)) out.push({ step: i + 1, account: a.id, written, balance });
      }
      rest = rest.split(a.name).join("□");
    }
    return out;
  });
}
