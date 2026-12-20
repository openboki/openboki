// 会計の基本的な計算(純粋関数)。採点エンジンと仕訳エディタの影響表示が共有する

export type Element = "asset" | "liability" | "equity" | "revenue" | "expense";
export type Change = "increase" | "decrease" | "none";
export type Side = "debit" | "credit";

export interface AccountInfo {
  id: string;
  name: string;
  aliases: string[];
  // 候補検索だけで引く読み(ひらがな)。科目名としては確定させない
  reading?: string[];
  // 候補検索だけで引く語(手付金 → 前払金・前受金)。複数の科目に当たるので、読みと違って完全一致でも確定させない(Issue #618)
  keywords?: string[];
  element: Element;
  contra: boolean;
  // 仮勘定(現金過不足)。残高が逆側に出たら、その側の部に正の金額で並べる
  temporary?: boolean;
  // 5要素のどれにも収まらない勘定(口別の勘定)。要素のバッジと増える側を出さない
  mixed?: boolean;
  // 一文の説明と、なぜその要素に属するか。ホバー解説と要素分類のフィードバックに使う
  short: string;
  why: string;
  // 用語集とポップオーバーの「例:」
  example?: string;
}

export interface JournalLine {
  account: string;
  amount: number;
}

export interface JournalEntry {
  debit: JournalLine[];
  credit: JournalLine[];
}

export const ELEMENT_LABELS: Record<Element, string> = {
  asset: "資産",
  liability: "負債",
  equity: "純資産",
  revenue: "収益",
  expense: "費用",
};

// whyは「なぜその要素か」の答えなので、問いが読めるように見出しを付けて用語の説明にする
export function accountSummary(account: Pick<AccountInfo, "element" | "why" | "temporary">): string {
  if (account.temporary) return `仮勘定として扱う理由: ${account.why}`;
  return `${ELEMENT_LABELS[account.element]}に分類する理由: ${account.why}`;
}

export const ELEMENTS: Element[] = ["asset", "liability", "equity", "revenue", "expense"];

// 借方で増える要素。それ以外は貸方で増える
const DEBIT_INCREASES: ReadonlySet<Element> = new Set(["asset", "expense"]);

/** その要素が増える側 */
export function increaseSide(element: Element): Side {
  return DEBIT_INCREASES.has(element) ? "debit" : "credit";
}

/** その科目自体が増える側。評価勘定(減価償却累計額など)は要素と逆の側で増える */
export function accountIncreaseSide(account: Pick<AccountInfo, "element" | "contra">): Side {
  const side = increaseSide(account.element);
  if (!account.contra) return side;
  return side === "debit" ? "credit" : "debit";
}

/**
 * 1行の仕訳が、その科目の属する要素をいくら増減させるか。
 * 評価勘定(減価償却累計額など)は「科目自体」は貸方で増えるが、「要素(資産)」は減るので、要素への影響は通常の科目と同じ式になる
 */
export function lineEffect(account: AccountInfo, side: Side, amount: number): number {
  return (increaseSide(account.element) === side ? 1 : -1) * amount;
}

export interface Impact {
  asset: number;
  liability: number;
  equity: number;
  revenue: number;
  expense: number;
  netIncome: number;
  // 純資産の変化(直接の増減 + 当期純利益)。演習の「純資産」はこの定義で問う
  equityTotal: number;
  debitTotal: number;
  creditTotal: number;
  balanced: boolean;
}

/** 仕訳が5要素と当期純利益に与える影響。未知の科目の行は無視する */
export function computeImpact(entry: JournalEntry, accounts: ReadonlyMap<string, AccountInfo>): Impact {
  const impact = { asset: 0, liability: 0, equity: 0, revenue: 0, expense: 0 };
  const apply = (lines: JournalLine[], side: Side) => {
    for (const line of lines) {
      const account = accounts.get(line.account);
      if (!account) continue;
      impact[account.element] += lineEffect(account, side, line.amount);
    }
  };
  apply(entry.debit, "debit");
  apply(entry.credit, "credit");
  const sum = (lines: JournalLine[]) => lines.reduce((t, l) => t + l.amount, 0);
  const debitTotal = sum(entry.debit);
  const creditTotal = sum(entry.credit);
  const netIncome = impact.revenue - impact.expense;
  return {
    ...impact,
    netIncome,
    equityTotal: impact.equity + netIncome,
    debitTotal,
    creditTotal,
    balanced: debitTotal === creditTotal && debitTotal > 0,
  };
}

export function toChange(delta: number): Change {
  if (delta > 0) return "increase";
  if (delta < 0) return "decrease";
  return "none";
}

/**
 * 科目名・別名から勘定科目を引く。前後の空白は無視する。
 * 候補は評価勘定を「貸倒引当金(控除)」と見せるので、評価勘定に限り末尾の「(控除)」(全角括弧も)を外して引く(Issue #809)
 */
export function findAccountByName(name: string, accounts: Iterable<AccountInfo>): AccountInfo | undefined {
  const needle = name.trim();
  if (!needle) return undefined;
  const contraNeedle = needle.replace(/[(（]控除[)）]$/, "").trim();
  for (const account of accounts) {
    if (account.name === needle || account.aliases.includes(needle)) return account;
    if (account.contra && contraNeedle !== needle && (account.name === contraNeedle || account.aliases.includes(contraNeedle))) return account;
  }
  return undefined;
}

export const toHiragana = (text: string) => text.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));

/** 検索語と候補を比べられる形に揃える。全角・半角、英字の大文字・小文字、空白の有無を無視し、カタカナはひらがなにする */
export const normalizeSearchText = (text: string) => toHiragana(text.normalize("NFKC").toLowerCase().replace(/\s/g, ""));

/** 候補検索で見る文字列。科目名・別名・読み・検索語。完全一致の解決(findAccountByName / findAccountByReading)はこれを使わない */
const searchTexts = (account: AccountInfo) => [account.name, ...account.aliases, ...(account.reading ?? []), ...(account.keywords ?? [])];

/** 入力途中の文字が科目名・別名・読み・検索語のどこかに部分一致するか */
export function matchesAccountQuery(account: AccountInfo, query: string): boolean {
  const q = normalizeSearchText(query);
  return searchTexts(account).some((text) => normalizeSearchText(text).includes(q));
}

/**
 * 科目の候補を5要素ごとにまとめる。入力が名前・別名・読みの先頭に一致する科目を先に出す。
 * 「借」で当座借越が借入金より先に指され、Enterで入っていた(Issue #425)。
 * 前方一致の要素グループを要素順に並べ、そのあとに部分一致の要素グループを並べるので、離れた位置で同じ要素が2度出ることがある。
 * グループ単位で前に出すと、資産の部分一致(貸倒引当金など)がほかの要素の前方一致(仕入)より先に来た(Issue #549)
 * 2つの段の境目で同じ要素が続くときは1つのグループにまとめる。「借」で「負債」の見出しが2回続いた(Issue #891)
 * 部分一致の段のグループは`partial`をtrueにする。候補は段の境目に区切りを出し、2度目の同じ見出しを別の分類に見せない(Issue #1031)
 * 仮勘定(現金過不足)はどの要素でもないので、要素のグループのあとに"temporary"のグループで並べる(Issue #663)
 * 口別の勘定も5要素に収まらないので(Issue #420)、同じく要素のグループのあとに"mixed"のグループで並べる(Issue #779)
 */
export function groupAccountCandidates(
  accounts: AccountInfo[],
  query: string,
): { element: Element | "temporary" | "mixed"; items: AccountInfo[]; partial: boolean }[] {
  const q = normalizeSearchText(query);
  const prefix = (a: AccountInfo) => searchTexts(a).some((t) => normalizeSearchText(t).startsWith(q));
  const matched = accounts.filter((a) => matchesAccountQuery(a, query));
  const byElement = (items: AccountInfo[], partial: boolean) =>
    [
      ...ELEMENTS.map((element) => ({ element, items: items.filter((a) => !a.temporary && !a.mixed && a.element === element), partial })),
      { element: "mixed" as const, items: items.filter((a) => a.mixed && !a.temporary), partial },
      { element: "temporary" as const, items: items.filter((a) => a.temporary), partial },
    ].filter((g) => g.items.length > 0);
  const groups = byElement(matched.filter(prefix), false);
  const partialGroups = byElement(
    matched.filter((a) => !prefix(a)),
    true,
  );
  for (const g of partialGroups) {
    const last = groups.at(-1);
    if (last?.element === g.element) last.items = [...last.items, ...g.items];
    else groups.push(g);
  }
  return groups;
}

/** 読みと完全に一致する科目がちょうど1つならそれを返す。「げんきん」は小口現金・現金過不足にも部分一致するので、候補の数では決まらない(Issue #292) */
export function findAccountByReading(query: string, accounts: Iterable<AccountInfo>): AccountInfo | undefined {
  const q = normalizeSearchText(query);
  if (!q) return undefined;
  const hits = [...accounts].filter((a) => (a.reading ?? []).some((r) => normalizeSearchText(r) === q));
  return hits.length === 1 ? hits[0] : undefined;
}

/** 行の順序と分け方を無視して、科目ごとの金額が同じ仕訳か(同じ科目の行は合算して比べる) */
export function sameEntry(a: JournalEntry, b: JournalEntry): boolean {
  const key = (lines: JournalLine[]) => {
    const totals = new Map<string, number>();
    for (const l of lines) totals.set(l.account, (totals.get(l.account) ?? 0) + l.amount);
    return [...totals]
      .map(([account, amount]) => `${account}:${amount}`)
      .sort()
      .join(",");
  };
  return key(a.debit) === key(b.debit) && key(a.credit) === key(b.credit);
}

export function formatAmount(amount: number): string {
  return amount.toLocaleString("ja-JP");
}
