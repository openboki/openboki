import { accounts, domains, misconceptions, paths, topics, units, type Unit } from "#content";
import { type AccountInfo, accountSummary } from "./accounting";

// ビルド済みコンテンツ(.velite)への読み出し口。ページとコンポーネントはここを通して参照する

export const accountList = accounts.accounts;
export const accountMap: ReadonlyMap<string, AccountInfo> = new Map(accountList.map((a) => [a.id, a]));
export const conceptList = domains.flatMap((d) => d.concepts.map((c) => ({ ...c, domain: d.id })));
export const conceptMap = new Map(conceptList.map((c) => [c.id, c]));
export const misconceptionMap = new Map(misconceptions.misconceptions.map((m) => [m.id, m]));
export const unitMap = new Map(units.map((u) => [u.id, u]));

export const sortedDomains = [...domains].sort((a, b) => a.order - b.order);
export const sortedPaths = [...paths].sort((a, b) => a.order - b.order);
export const sortedTopics = topics.filter((t) => !t.hidden).sort((a, b) => a.order - b.order);

export function unitsOfTopic(topicId: string): Unit[] {
  return units.filter((u) => u.topic === topicId).sort((a, b) => a.level - b.level || a.order - b.order);
}

/** ふりかえりから進む次の単元。テーマ末尾では次のテーマ(知識の正本の順。ADR 0002)の最初の単元。
 * 3級の単元から歴史の単元へ誘導しないよう、同じkindの単元の中だけで探す */
export function nextUnit(unit: Unit): Unit | undefined {
  const sameKind = (topicId: string) => unitsOfTopic(topicId).filter((u) => u.kind === unit.kind);
  const siblings = sameKind(unit.topic);
  const inTopic = siblings[siblings.findIndex((u) => u.id === unit.id) + 1];
  if (inTopic) return inTopic;
  // 非表示テーマ(チュートリアル)は順序の外なので、通常のテーマへはつながない
  const topicIdx = sortedTopics.findIndex((t) => t.id === unit.topic);
  if (topicIdx < 0) return undefined;
  for (const t of sortedTopics.slice(topicIdx + 1)) {
    const first = sameKind(t.id)[0];
    if (first) return first;
  }
  return undefined;
}

/** unitがtargetIdの単元を(前提の前提も含めて)前提にしているか。循環はveliteの検査で弾いている */
export function dependsOnUnit(unit: Unit, targetId: string): boolean {
  return unit.requires.some((id) => id === targetId || dependsOnUnit(unitMap.get(id)!, targetId));
}

export function getPath(id: string) {
  return paths.find((p) => p.id === id);
}

/** その単元を含む学習パス。複数のパスに共通の単元(5つの要素と仕訳)のふりかえりで、
 * テーマ順の「次の単元」とは別に、進んでいるパスの続きへ戻る道を出す(Issue #623) */
export function pathsOfUnit(unitId: string) {
  return sortedPaths.filter((p) => p.sections.some((s) => s.units.includes(unitId)));
}

/** その概念を初めて説明する単元 */
export function introducingUnit(conceptId: string): Unit | undefined {
  return units.find((u) => u.introduces.includes(conceptId));
}

export const LEVEL_LABELS: Record<number, string> = { 1: "入門", 2: "基礎", 3: "応用", 4: "専門" };

// 用語ポップオーバーと用語集が使う、概念と勘定科目を同じ形にそろえた項目
export interface GlossaryEntry {
  id: string;
  kind: "concept" | "account";
  name: string;
  // 別名。概念と勘定科目の両方から集める
  aliases: string[];
  // ひらがなの読み。用語集の検索で引く
  reading: string[];
  short: string;
  summary: string;
  example?: string;
  element?: AccountInfo["element"];
  contra?: boolean;
  temporary?: boolean;
  related: { id: string; name: string }[];
  unit?: { id: string; title: string };
  // 単元限定の科目(scenario.accounts)。用語集に項目が無いので「用語集で見る」を出さない
  local?: boolean;
}

function nameOf(id: string): string {
  return conceptMap.get(id)?.name ?? accountMap.get(id)?.name ?? id;
}

// 概念と勘定科目が同じIDを持つもの(小口現金など)は同じ用語なので、用語集では1項目にまとめる。
// 概念の説明(summary / example / 単元)を採り、勘定科目の要素を足す。関連に自分自身は並べない(Issue #24)
const accountById = new Map(accountList.map((a) => [a.id, a]));
export const glossary: GlossaryEntry[] = [
  ...conceptList.map((c) => {
    const account = accountById.get(c.id);
    const related = [...new Set([...c.requires, ...c.related, ...c.contrasts, ...(account?.concepts ?? [])])].filter((id) => id !== c.id);
    return {
      id: c.id,
      kind: "concept" as const,
      name: c.name,
      aliases: [...c.aliases, ...(account?.aliases ?? [])],
      reading: [...c.reading, ...(account?.reading ?? [])],
      short: c.short,
      summary: c.summary,
      example: c.example,
      element: account?.element,
      contra: account?.contra,
      temporary: account?.temporary,
      // relatedとcontrastsの両方に挙げる概念があるので、先に出た方だけ残す
      related: related.map((id) => ({ id, name: nameOf(id) })),
      unit: (() => {
        const u = introducingUnit(c.id);
        return u ? { id: u.id, title: u.title } : undefined;
      })(),
    };
  }),
  ...accountList
    .filter((a) => !conceptMap.has(a.id))
    .map((a) => ({
      id: a.id,
      kind: "account" as const,
      name: a.name,
      aliases: a.aliases,
      reading: a.reading,
      short: a.short,
      summary: accountSummary(a),
      example: a.example,
      element: a.element,
      contra: a.contra,
      temporary: a.temporary,
      related: a.concepts.map((id) => ({ id, name: nameOf(id) })),
    })),
];

export const glossaryMap = new Map(glossary.map((g) => [g.id, g]));

// 結果ペインの科目名も本文と同じ説明を開く。このモジュールをクライアントで読むと全単元が同梱されるので、ページから項目ごと渡す(Issue #82)
export type GlossaryAccount = AccountInfo & { glossary: GlossaryEntry };
export const glossaryAccountList: GlossaryAccount[] = accountList.map((a) => ({ ...a, glossary: glossaryMap.get(a.id)! }));

/**
 * その単元のIDEに渡す科目。全体マスタの後ろに単元限定の科目(scenario.accounts)を足す。
 * 単元限定の科目は用語集に載せず、ポップオーバーの項目もここで作る(ADR 0009)
 */
export function unitAccountList(local: Unit["scenario"]["accounts"]): GlossaryAccount[] {
  return [
    ...glossaryAccountList,
    ...local.map((a) => {
      // 用語集が同じ語を名前か別名に持つ科目に「載っていません」と言うと食い違う(Issue #907)
      const listed = a.concepts.map((id) => glossaryMap.get(id)).find((g) => g && (g.name === a.name || g.aliases.includes(a.name)));
      return {
        ...a,
        aliases: [],
        contra: false,
        short: a.why,
        glossary: {
          id: a.id,
          kind: "account" as const,
          name: a.name,
          aliases: [],
          reading: a.reading,
          short: a.why,
          summary: listed
            ? `この単元だけで使う勘定科目です。用語集では「${listed.name}」として載っています。`
            : "この単元だけで使う勘定科目です。用語集には載っていません。",
          element: a.mixed ? undefined : a.element,
          related: a.concepts.map((id) => ({ id, name: nameOf(id) })),
          local: true,
        },
      };
    }),
  ];
}

type JournalLines = { debit: { account?: string }[]; credit: { account?: string }[] };

/** 単元の開始残高と課題(誤答パターンを含む)が参照する科目ID */
function referencedAccountIds(unit: Unit): Set<string> {
  const entries: Partial<JournalLines>[] = [{ debit: unit.scenario.opening, credit: [] }];
  const ids: string[] = [];
  for (const { task } of unit.steps) {
    switch (task.type) {
      case "observe":
        entries.push(...task.entries);
        break;
      case "post":
        entries.push(task.answer, ...task.alternatives, ...task.wrong_patterns.map((p) => p.match));
        break;
      case "predict":
        entries.push(task.entry);
        break;
      case "classify":
        ids.push(...(task.accounts ?? []), ...Object.keys(task.misconceptions));
        break;
      case "debug":
        entries.push(...task.entries, task.answer.entry, ...task.wrong_patterns.map((p) => p.match as Partial<JournalLines>));
        break;
    }
  }
  for (const e of entries) for (const l of [...(e.debit ?? []), ...(e.credit ?? [])]) if (l.account) ids.push(l.account);
  return new Set(ids);
}

/**
 * 単元のIDEに渡す科目。historyの単元は時代に無い科目を候補に出さないため、
 * 全体マスタの科目をその単元が参照するものだけに絞る(Issue #331)
 */
export function ideAccountList(unit: Unit): GlossaryAccount[] {
  const accounts = unitAccountList(unit.scenario.accounts);
  if (unit.kind !== "history") return accounts;
  const used = referencedAccountIds(unit);
  return accounts.filter((a) => a.glossary.local || used.has(a.id));
}
