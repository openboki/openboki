"use client";

import Link from "next/link";
import { Fragment, type FocusEvent, type MouseEvent, type ReactNode, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import type { Unit } from "#content";
import type { GlossaryAccount, GlossaryEntry } from "@/lib/content";
import { type AccountInfo, type Change, type Element, type JournalEntry, type Side, ELEMENT_LABELS, ELEMENTS, computeImpact, findAccountByName, formatAmount, matchesAccountQuery, toChange } from "@/lib/accounting";
import { splitAmounts } from "@/lib/task-text";
import { ElementBadge } from "@/components/element-badge";
import { AccountName } from "@/components/account-name";
import { CheckCircle2, CircleAlert } from "lucide-react";
import { type EditableEntry, type EditableLine, emptyEntry, fromJournalEntry, isIncompleteLine, parseAmount, toJournalEntry } from "@/lib/journal-editable";
import { type ClassifyResult, type DebugAnswer, type EffectAnswer, type GradeResult, type PredictResult, type Task, canRevealAnswer, classifyBoard, gradeCalc, gradeClassify, gradeDebug, gradePost, gradePredict, gradeTweak, predictElements, tweakRestoreValues } from "@/lib/grading";
import { evaluateFormula } from "@/lib/formulas";
import { type OpeningLine, computeBalances, diffBalances } from "@/lib/ledger";
import { CookieBlockedError, fetchProgress, onUnitResetElsewhere, recordAttempt, resetOutOfRangeStep, setUnitProgress, unitSessionKey } from "@/lib/progress";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { JournalEditor } from "@/components/journal-editor";
import { StatementsPane } from "./statements-pane";
import { useRovingTerms } from "./use-roving-terms";
import { DIFF_ROW_CLASS, DiffMark, ImpactCompare } from "./impact-compare";
import { ClassifyBoard } from "./classify-board";
import { TweakPanel } from "./tweak-panel";
import { LedgerTab, TrialBalanceTable } from "./ledger-tab";
import { type Flight, FlyingAmounts } from "./flying-amounts";
import { type Burst, Celebration } from "./celebration";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TutorialTour } from "./tutorial-tour";
import { HelpDialog } from "./help-dialog";
import { HelpControlsContext, HelpIcon } from "./help-icon";
import { FirstTimeNote } from "./first-time-note";
import { ResetUnitDialog } from "@/components/reset-unit-dialog";
import { Spotlight } from "./spotlight";
import { SpotIllustration } from "@/components/illustrations/spot-illustration";
import type { IllustrationName } from "@/lib/illustrations";
import { type HelpContext, type HelpTopic, SANDBOX_NOT_SAVED, firstTimeTopic } from "@/lib/help-topics";
import { FIRST_UNIT_AFTER_TUTORIAL, TUTORIAL_UNIT_ID, markSeen, updateTutorial, useTutorialState } from "@/lib/tutorial-store";

// 会計IDEの本体。ステップの進行、帳簿(記帳済みの仕訳)、課題の確認と記録をまとめて持つ(docs/ide-design.md)

export interface IdeStep {
  title: string;
  task: Task;
  illustration?: IllustrationName;
}

export interface IdeUnit {
  id: string;
  title: string;
  // 単元の種類。歴史の単元は5要素の比較表を出さず、採点の文言もページの左右で言う
  kind: Unit["kind"];
  company: string;
  // 時代と舞台(scenario.era)。歴史の単元だけが持つ
  era?: string;
  // 金額の単位(scenario.currency)
  currency: string;
  // 結果ペインの段階(scenario.view)
  view: "none" | "ledger" | "statements";
  opening: OpeningLine[];
  steps: IdeStep[];
  next?: { id: string; title: string };
  // 前提の単元。テーマのページが「各単元の冒頭に示す」と案内している(Issue #380)
  requires: { id: string; title: string }[];
}

export interface MisconceptionInfo {
  id: string;
  name: string;
  description: string;
  correct: string;
  // isLater: 案内先がいまの単元を前提にしている(まだ読めない)
  remediation: { id: string; title: string; isLater: boolean };
}

interface Props {
  unit: IdeUnit;
  accounts: GlossaryAccount[];
  /** 結果ペインの「当期純利益」の行で開く用語 */
  netIncomeTerm: GlossaryEntry;
  balanceSheetTerm: GlossaryEntry;
  incomeStatementTerm: GlossaryEntry;
  misconceptions: Record<string, MisconceptionInfo>;
  // ステップごとの説明文(サーバーでMarkdownを描画済み)
  narratives: ReactNode[];
  // チュートリアル単元だけに渡す、戻り先にできる単元のidと名前
  returnTitles?: Record<string, string>;
}

interface Posted {
  step: number;
  memo: string;
  entry: JournalEntry;
}

type Pane = "guide" | "work" | "result";

const CHANGE_LABELS: Record<Change, string> = { increase: "増える", decrease: "減る", none: "変わらない" };
const PANES: Pane[] = ["guide", "work", "result"];
const PANE_LABELS: Record<Pane, string> = { guide: "ガイド", work: "ワークスペース", result: "結果" };
// スマホ幅ではフォーカスで画面内へ移したときに、上に固定したタブ列(高さ45px)の下へ潜らせない(Issue #240)
const FOCUS_TARGET_CLASS = "scroll-mt-12 lg:scroll-mt-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring";

// URLの ?tour=1でチュートリアルを強制的に始める(「使い方」からのやり直し)
const noop = () => () => {};
function readForceTour(): boolean {
  return new URLSearchParams(window.location.search).get("tour") === "1";
}
// 初回バナーから来たときの元の単元id(Issue #224)
function readReturnFrom(): string | null {
  return new URLSearchParams(window.location.search).get("from");
}

// トップの「続きから」から来たときは、案内を押さずに前回のステップを開く(Issue #375)
function readAutoResume(): boolean {
  return new URLSearchParams(window.location.search).get("resume") === "1";
}

// 「自由に試す」の記帳の見出し。案内(SANDBOX_NOT_SAVED)のとおり再読み込みで消すため、sessionStorageに書かない(Issue #319)
const FREE_POST_MEMO = "自由に記帳";

/** ステップを飛ばして再開するとき、そこまでの仕訳を課題の答えから復元する */
function replayEntries(steps: IdeStep[], upto: number): Posted[] {
  const posted: Posted[] = [];
  steps.slice(0, upto).forEach((s, i) => {
    const t = s.task;
    if (t.type === "observe") t.entries.forEach((e) => posted.push({ step: i, memo: e.memo ?? s.title, entry: e }));
    if (t.type === "post") posted.push({ step: i, memo: t.transaction, entry: t.answer });
    if (t.type === "predict") posted.push({ step: i, memo: t.transaction, entry: t.entry });
    if (t.type === "debug") t.entries.forEach((e, j) => posted.push({ step: i, memo: e.memo ?? s.title, entry: j === t.answer.index ? t.answer.entry : e }));
  });
  return posted;
}

/** ステップに入った時点で自動的に積む仕訳。observeの仕訳と、debugの誤りを含んだままの仕訳 */
function enteredEntries(steps: IdeStep[], index: number): Posted[] {
  const s = steps[index];
  if (s.task.type !== "observe" && s.task.type !== "debug") return [];
  return s.task.entries.map((e) => ({ step: index, memo: e.memo ?? s.title, entry: e }));
}

/** 単元を開いた時点の帳簿。最初のステップは画面を開いた時点で表示され、goToを通らないので、その自動記帳分もここで積む(Issue #1166) */
export function initialPosted(steps: IdeStep[]): Posted[] {
  return enteredEntries(steps, 0);
}

/** debugのステップの記帳のうち、index行目を直した仕訳に置き換える。行の見出し(memo)は元の行のまま */
function fixDebugRow(posted: Posted[], step: number, index: number, entry: JournalEntry): Posted[] {
  let row = 0;
  return posted.map((p) => (p.step === step && row++ === index ? { ...p, entry } : p));
}

/** debugの行を仕訳エディタに読み込む。空の側には空行を1つ置き、そのまま書き足せるようにする */
function editableRow(entry: JournalEntry, accounts: ReadonlyMap<string, AccountInfo>): EditableEntry {
  const e = fromJournalEntry(entry, accounts);
  return { debit: e.debit.length ? e.debit : [{ accountName: "", amount: "" }], credit: e.credit.length ? e.credit : [{ accountName: "", amount: "" }] };
}

// 同じタブで単元を離れて戻ったとき(戻る・reload・他ページから)に、離れる前のステップと入力途中の答えを戻す(Issue #83)。
// タブを閉じれば消え、次に開いたときはDBの進捗から「続きから」を出す
interface SessionSnapshot {
  stepIndex: number;
  reached: number;
  posted: Posted[];
  draft: EditableEntry;
  effect: Partial<EffectAnswer>;
  placed: Partial<Record<string, string>>;
  calcValue: string;
  params: Record<string, number>;
  attempts: number;
  answered: [number, unknown][];
  stepAttempts: [number, number][];
  // 未正解のステップで最後に採点した答え(JSON)。戻したあとも誤答の説明を出し、同じ答えを二重に記録しない
  gradedAnswer: string | null;
  // debugで選んでいる行
  debugRow?: number | null;
  // 控えを書いた時点で知っていたDBのreset_at。nullは戻したことが無い、無ければ不明(Issue #908)
  resetAt?: string | null;
}
const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const isStepIndex = (v: unknown, stepCount: number) => Number.isInteger(v) && (v as number) >= 0 && (v as number) < stepCount;
const isPair = (v: unknown) => Array.isArray(v) && v.length === 2 && Number.isInteger(v[0]);
function isEntry(v: unknown, accounts: ReadonlyMap<string, AccountInfo>) {
  const lines = (side: unknown) => Array.isArray(side) && side.every((l) => isObject(l) && accounts.has(l.account as string) && typeof l.amount === "number");
  return isObject(v) && lines(v.debit) && lines(v.credit);
}
function isEditable(v: unknown) {
  const lines = (side: unknown) => Array.isArray(side) && side.every((l) => isObject(l) && typeof l.accountName === "string" && typeof l.amount === "string");
  return isObject(v) && lines(v.debit) && lines(v.credit);
}

// 同じ答えかを比べるキー。DBのjsonbはキーの順を並べ替えるので、保存済みの答えとも一致するようキーを整列して文字列にする(Issue #367)
function answerKey(answer: unknown) {
  return JSON.stringify(answer, (_, v: unknown) =>
    isObject(v) ?Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))) : v,
  );
}

// 手で書き換えた値や、形を変えた更新の前から開いていたタブの値で落ちないよう、形が合わなければ丸ごと捨てる(Issue #277)。
// 科目IDが変わったあとの記帳も、貸借対照表が合わなくなるので捨てる
function readSession(unitId: string, stepCount: number, accounts: ReadonlyMap<string, AccountInfo>): SessionSnapshot | null {
  try {
    const raw = window.sessionStorage.getItem(unitSessionKey(unitId));
    const s: unknown = raw ? JSON.parse(raw) : null;
    if (!isObject(s)) return null;
    const valid =
      isStepIndex(s.stepIndex, stepCount) &&
      isStepIndex(s.reached, stepCount) &&
      Array.isArray(s.posted) &&
      s.posted.every((p) => isObject(p) && Number.isInteger(p.step) && typeof p.memo === "string" && isEntry(p.entry, accounts)) &&
      isEditable(s.draft) &&
      isObject(s.effect) &&
      isObject(s.placed) &&
      typeof s.calcValue === "string" &&
      isObject(s.params) &&
      typeof s.attempts === "number" &&
      Array.isArray(s.answered) &&
      s.answered.every(isPair) &&
      Array.isArray(s.stepAttempts) &&
      s.stepAttempts.every((p) => isPair(p) && typeof p[1] === "number") &&
      (s.gradedAnswer === null || typeof s.gradedAnswer === "string") &&
      (s.debugRow === undefined || s.debugRow === null || Number.isInteger(s.debugRow)) &&
      (s.resetAt === undefined || s.resetAt === null || typeof s.resetAt === "string");
    if (!valid) return null;
    if (typeof s.gradedAnswer === "string") JSON.parse(s.gradedAnswer);
    return s as unknown as SessionSnapshot;
  } catch {
    return null;
  }
}

// ダブルクリックの2回目は、1回目で描画された次のステップや同じ位置の最終ステップのリンクに当たる(Issue #198)。
// ブラウザの数えるクリック回数で見分けるので、キーボード(detail 0)と普通の1回押しは妨げない
function isRepeatedClick(e: MouseEvent<HTMLElement>) {
  return e.detail > 1;
}

export function IdeShell({ unit, accounts, netIncomeTerm, balanceSheetTerm, incomeStatementTerm, misconceptions, narratives, returnTitles }: Props) {
  const accountMap = useMemo(() => new Map(accounts.map((a) => [a.id, a])), [accounts]);
  const [stepIndex, setStepIndex] = useState(0);
  const [posted, setPosted] = useState<Posted[]>(() => initialPosted(unit.steps));
  const [draft, setDraft] = useState<EditableEntry>(emptyEntry);
  // postを最後に採点したときの仕訳。比較表を採点した答えに固定する(Issue #129)
  const [gradedEntry, setGradedEntry] = useState<JournalEntry | null>(null);
  // 問題文の金額を挿入したあと、描画後にその金額欄へフォーカスとカーソルを戻す
  const amountCaret = useRef<{ field: string; pos: number } | null>(null);
  const autoFocusedAmount = useRef<HTMLInputElement | null>(null);
  const [effect, setEffect] = useState<Partial<EffectAnswer>>({});
  const [params, setParams] = useState<Record<string, number>>({});
  const [placed, setPlaced] = useState<Partial<Record<string, string>>>({});
  // classifyを最後に採点したときの配置。採点後に移した科目を見分ける(Issue #66)
  const [gradedPlaced, setGradedPlaced] = useState<Partial<Record<string, string>>>({});
  const [calcValue, setCalcValue] = useState("");
  // debugで選んだ行(0始まり)。選ぶとその行が仕訳エディタに読み込まれる
  const [debugRow, setDebugRow] = useState<number | null>(null);
  // debugで行を替える前の下書き(行番号ごと)。行を見比べて戻ったときに直しかけた入力を戻す(Issue #803)
  const debugDrafts = useRef(new Map<number, EditableEntry>());
  // calcの入力が金額として読めないときの理由。採点も記録もしない(Issue #43)
  const [calcError, setCalcError] = useState<string | null>(null);
  // 直近の採点結果そのもの。画面に出すのは、これから導出するresult
  const [gradedResult, setResult] = useState<GradeResult | ClassifyResult | PredictResult | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [pane, setPane] = useState<Pane>("guide");
  // 初回バナーの判定に使う、どこに回答の記録があるか。進捗を読み終えるまでは"loading"にして、記録のある学習者にバナーが一瞬出ないようにする
  // チュートリアル単元だけの記録はツアーを途中で離れた人なので、案内を続ける(Issue #327)
  const [recordScope, setRecordScope] = useState<"loading" | "none" | "tutorial" | "other">("loading");
  const [resumeStep, setResumeStep] = useState<number | null>(null);
  // 完了した単元は途中扱いの「前回はステップNまで」にしない(Issue #276)
  const [resumeCompleted, setResumeCompleted] = useState(false);
  // sessionStorageから戻したときは、DBの進捗で「続きから」を出さない(Issue #83)
  const restoredSession = useRef(false);
  const [sessionLoaded, setSessionLoaded] = useState(false);
  const [resumeSolved, setResumeSolved] = useState(false);
  // 再開するステップの最後の回答。predictは誤答でも進めるので、その予想を復元する(Issue #10)
  const [resumeAnswer, setResumeAnswer] = useState<unknown>(undefined);
  // 再開するステップの保存済みの誤答回数。未正解なら引き継いで「答えを見る」を離脱前と揃える(Issue #21)
  const [resumeWrong, setResumeWrong] = useState(0);
  // 再開地点より前の、達成済みのステップとその保存済みの答え。「続きから」でansweredに渡す(Issue #175)
  const resumeAnswered = useRef(new Map<number, unknown>());
  // sessionStorageから戻したタブで、DBにある達成済みのステップとその答え。別のタブで解いた分を取り込む(Issue #701)
  const [solvedElsewhere, setSolvedElsewhere] = useState<ReadonlyMap<number, unknown> | null>(null);
  // sessionStorageから戻したタブでの、DBの保存位置。トップの「続きから」で来たとき、別のタブで進んだ先へ移すのに使う(Issue #913)
  const [savedElsewhere, setSavedElsewhere] = useState<number | null>(null);
  // 保存済みの進捗をanswered・postedに取り込んだか。案内は「続きから」を押すまで残すので、取り込みは1回だけにする
  const resumeAdopted = useRef(false);
  // 再開するステップが未正解なら、その最後の誤答。着いた時点でgradedAnswerに入れ、同じ誤答を2回目に数えない(Issue #367)
  const resumeGraded = useRef<{ step: number; key: string } | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  // 別のタブでこの単元を未完了に戻されたタブ。進捗も控えも書かず、読み込み直せばDBの進捗(ステップ1)から始まる(Issue #528)
  const staleTab = useRef(false);
  // このタブの控えがどの周(DBのreset_at)の進捗か。単元を離れているあいだに別のタブで戻されると、BroadcastChannelの知らせは届かない(Issue #908)
  const knownResetAt = useRef<string | null | undefined>(undefined);
  const [sessionOutdated, setSessionOutdated] = useState(false);
  // 保存の成功で消えるsaveErrorとは分ける。読み込み直すまで「続きから」が出ないことを知らせ続ける
  const [loadError, setLoadError] = useState(false);
  const [tweakDone, setTweakDone] = useState(false);
  // 回答を確定したステップ。同一ティックの連打ではstateが更新前なので、refで同期的に弾く
  const answeredStep = useRef<number | null>(null);
  // このセッションで最も先まで進んだステップ。これより前は達成済みなので、見直しから「次へ」で戻れる
  const [reached, setReached] = useState(0);
  // このセッションで正解(predictは回答)したステップとその答え。「← 前へ」で戻ってから戻ってきたときに達成状態を復元する(Issue #16)
  const answered = useRef(new Map<number, unknown>());
  // 離れたステップの誤答回数。「← 前へ」→「次へ →」で戻っても「答えを見る」を離れる前と揃える(Issue #247)
  const stepAttempts = useRef(new Map<number, number>());
  // このステップで最後に採点した答え。同じ答えの連打(ダブルクリック)は1回の回答として扱う(Issue #15)
  const gradedAnswer = useRef<string | null>(null);
  const gradedAt = useRef(0);
  // 同じ答えで押し直した回数。無反応に見えないよう案内を出し、押すたびに出し直す(Issue #178)
  const [repeated, setRepeated] = useState(0);
  // 自由記帳で最後に記帳した下書き。同じ仕訳を入れ直して記帳するのは正当なので、内容ではなくインスタンスで同一ティックの連打を弾く(Issue #158)
  const freePostedDraft = useRef<EditableEntry | null>(null);
  // 保存済みのstep。見直しや案内前の「次へ」で保存するstepを下げないために持つ
  const savedStep = useRef(0);
  const unsavedProgress = useRef(false);
  // このタブが進捗を書いたユーザー。Cookieが消えて回答が別のゲストで保存されたら、その人にもいまの位置を残す(Issue #325)
  const progressUser = useRef<string | null>(null);
  // 失敗した回答と進捗は最新の1件ずつ持ち、次の保存で再送する。進捗は後勝ちのupsertなので、新しい進捗を送るときは古い方を捨てる
  const failedAttempt = useRef<(() => Promise<void>) | null>(null);
  const failedProgress = useRef<(() => Promise<void>) | null>(null);
  // 帳簿をさかのぼる: 何件目までの記帳で財務諸表を見るか(nullは最新)。記帳したら結果が見えるよう最新に戻す
  const [viewUpto, setViewUpto] = useState<number | null>(null);
  // 取引の流れのアニメーション。記帳が成功した仕訳を次の描画で測って飛ばす
  const [pendingFlight, setPendingFlight] = useState<JournalEntry | null>(null);
  const [flights, setFlights] = useState<Flight[]>([]);
  // 祝福。セッション中に初めてそのステップに正解した、または最後のステップに着いたときだけ出す(復元や再正解では出さない)
  const [bursts, setBursts] = useState<Burst[]>([]);
  const [pulseNext, setPulseNext] = useState(false);
  const celebratedSteps = useRef(new Set<number>());
  // 採点で押したボタンが消えるときは、フォーカスがbodyに落ちないよう結果へ移す(復元や誤答では動かさない)
  const statusBox = useRef<HTMLDivElement>(null);
  const focusStatus = useRef(false);
  // tweakは動かしている最中に達成するので、フォーカスはスライダーに残し、達成後の最初のTabだけ状態欄へ渡す(Issue #200, #320)
  const tabToStatus = useRef(false);
  // 誤答のとき、直す対象を下部パネルの上へ出す(Issue #180)
  const revealWrong = useRef(false);
  // 「答えを見る」で正解を入れた後、確定ボタンを押すまで次の操作を案内する(Issue #195)
  const [revealed, setRevealed] = useState(false);
  const bottomBar = useRef<HTMLDivElement>(null);
  // 採点を通らずに消えるボタンの移し先(Issue #85)
  const stepHeading = useRef<HTMLHeadingElement>(null);
  const hintText = useRef<HTMLParagraphElement>(null);
  const workPane = useRef<HTMLElement>(null);
  const paneTabs = useRef<HTMLDivElement>(null);
  const rewindSlider = useRef<HTMLInputElement>(null);
  // view: ledgerの試算と元帳も、結果ペインの科目名をTab停止1つにまとめる(Issue #1023)
  const ledgerRoving = useRovingTerms();
  const tutorial = useTutorialState();
  const [helpOpen, setHelpOpen] = useState(false);
  // 「?」の「もっと詳しく」から開いたときに見せる話題
  const [helpFocus, setHelpFocus] = useState<string | null>(null);
  // 「?」やnoteの「くわしく」から開いたときの、閉じたあとのフォーカスの戻り先(Issue #101)
  const helpReturnTo = useRef<HTMLElement | null>(null);
  // 「場所を示す」で光らせている対象(data-tourの値)
  const [spotlight, setSpotlight] = useState<string | null>(null);
  const forceTour = useSyncExternalStore(noop, readForceTour, () => false);
  const isTutorialUnit = unit.id === TUTORIAL_UNIT_ID;
  const [tourExited, setTourExited] = useState(false);
  const [tourKey, setTourKey] = useState(0);
  const tourWanted = isTutorialUnit && (tutorial.status === "pending" || forceTour || tourKey > 0);
  // 最後のカードでstatusがdoneになっても、閉じるまでカードを出し続ける(Issue #397)
  const [tourShown, setTourShown] = useState(false);
  if (tourWanted && !tourShown) setTourShown(true);
  const tourActive = isTutorialUnit && !tourExited && (tourWanted || tourShown);
  const returnFrom = useSyncExternalStore(noop, readReturnFrom, () => null);
  const autoResume = useSyncExternalStore(noop, readAutoResume, () => false);
  // fromはURL由来なので、constructorや__proto__がプロトタイプのプロパティを引かないよう自前のキーだけ見る(Issue #428)
  const returnTitle = returnFrom && returnTitles && Object.hasOwn(returnTitles, returnFrom) ? returnTitles[returnFrom] : undefined;
  const exitTour = () => {
    setTourExited(true);
    if (!forceTour) return;
    // ?tour=1は一度きりの指示。URLに残すとreloadのたびにツアーが始まり直す(Issue #81)
    const url = new URL(window.location.href);
    url.searchParams.delete("tour");
    window.history.replaceState(null, "", url);
  };
  const restartTour = () => {
    setPosted(initialPosted(unit.steps));
    answered.current.clear();
    goTo(0);
    setReached(0);
    setTourExited(false);
    setTourKey((k) => k + 1);
  };

  // 新しい行が描画されてから出発点と到着点を測る必要があるので、次のフレームで測る
  useEffect(() => {
    if (!pendingFlight) return;
    const raf = requestAnimationFrame(() => {
      const next: Flight[] = [];
      const measure = (side: "debit" | "credit") =>
        pendingFlight[side].forEach((line, i) => {
          const from = document.querySelector<HTMLElement>(`[data-journal-line="${side}-${i}"]`)?.getBoundingClientRect();
          const to = document.querySelector<HTMLElement>(`[data-account="${line.account}"]`)?.getBoundingClientRect();
          const account = accountMap.get(line.account);
          // どちらかが画面に無い(スマートフォンで別タブ)ときは飛ばさない
          if (!from || !to || !account || to.width === 0 || from.width === 0) return;
          next.push({
            id: `${Date.now()}-${side}-${i}`,
            element: account.element,
            amount: line.amount,
            from: { x: from.left + from.width * 0.6, y: from.top + from.height / 2 - 10 },
            to: { x: to.right - 80, y: to.top },
          });
        });
      measure("debit");
      measure("credit");
      setFlights(next);
      setPendingFlight(null);
    });
    return () => cancelAnimationFrame(raf);
  }, [pendingFlight, accountMap]);

  const step = unit.steps[stepIndex];
  const task = step.task;
  const isLast = stepIndex === unit.steps.length - 1;

  // 前回の続きがあれば案内する
  useEffect(() => {
    fetchProgress()
      .then((p) => {
        const recorded = p?.recorded ?? [];
        setRecordScope(recorded.length === 0 ? "none" : recorded.every((id) => id === TUTORIAL_UNIT_ID) ? "tutorial" : "other");
        if (p) progressUser.current ??= p.userId;
        if (p) {
          const resetAt = p.resetAt[unit.id] ?? null;
          const outdated = restoredSession.current && knownResetAt.current !== undefined && knownResetAt.current !== resetAt;
          knownResetAt.current = resetAt;
          if (outdated) {
            // 控えは戻す前の周の到達位置と答えなので捨て、ステップ1に戻してから進捗を読み直す。残すと見直すだけで完了を書き戻す
            restoredSession.current = false;
            setSessionOutdated(true);
            return;
          }
        }
        const saved = p?.units[unit.id];
        const outOfRange = saved !== undefined && saved.step >= unit.steps.length;
        // 終えていた単元は、ステップが減っても最後のステップを保存位置として扱い、完了の案内を出し続ける(Issue #385)
        const keepLast = outOfRange && saved.status === "completed";
        const lastStep = unit.steps.length - 1;
        const savedAt = keepLast ? lastStep : saved?.step;
        // ステップを減らした単元では保存値が範囲外になる。そのまま持つと最後に着いても完了にならないので無視し、DBの値も戻す(再開できるように)
        if (saved && !outOfRange) savedStep.current = saved.step;
        else if (saved) {
          const reset = resetOutOfRangeStep(unit.id, unit.steps.length);
          // RPCは0に戻すので、終えていた単元は最後のステップへ上げ直す(後退防止のトリガーは上げる更新を通す)
          (keepLast ? reset.then(() => setUnitProgress(unit.id, "completed", lastStep)) : reset).catch((e: Error) => console.error(e));
          if (keepLast) savedStep.current = lastStep;
        }
        if (saved && savedAt !== undefined && savedAt > 0 && savedAt < unit.steps.length && !restoredSession.current) {
          const answer = p.answers[unit.id]?.[savedAt];
          resumeAnswered.current = new Map(
            Object.entries(p.answers[unit.id] ?? {})
              .map(([i, a]) => [Number(i), a] as const)
              .filter(([i]) => i < savedAt && (p.solved[unit.id]?.includes(i) || unit.steps[i].task.type === "predict")),
          );
          setResumeStep(savedAt);
          setResumeCompleted(saved.status === "completed");
          setResumeAnswer(answer);
          setResumeWrong(p.wrong[unit.id]?.[savedAt] ?? 0);
          setResumeSolved((p.solved[unit.id]?.includes(savedAt) ?? false) || (unit.steps[savedAt].task.type === "predict" && answer !== undefined));
        }
        if (p && restoredSession.current) {
          setSolvedElsewhere(
            new Map(
              Object.entries(p.answers[unit.id] ?? {})
                .map(([i, a]) => [Number(i), a] as const)
                .filter(([i]) => i < unit.steps.length && (p.solved[unit.id]?.includes(i) || unit.steps[i].task.type === "predict")),
            ),
          );
          if (savedAt !== undefined && savedAt < unit.steps.length) setSavedElsewhere(savedAt);
        }
      })
      .catch((e: Error) => {
        console.error(e);
        setLoadError(true);
      });
  }, [unit.id, unit.steps.length, sessionOutdated]);

  // 「← 前へ」で戻ってもpostedには後のステップの仕訳が残るので、画面の帳簿と残高は表示中のステップまでで出す
  const visiblePosted = useMemo(() => posted.filter((p) => p.step <= stepIndex), [posted, stepIndex]);
  const balancesBefore = useMemo(
    () => computeBalances(unit.opening, posted.filter((p) => p.step < stepIndex).map((p) => p.entry), accountMap),
    [unit.opening, posted, stepIndex, accountMap],
  );
  const balancesNow = useMemo(() => computeBalances(unit.opening, visiblePosted.map((p) => p.entry), accountMap), [unit.opening, visiblePosted, accountMap]);
  const diff = useMemo(() => diffBalances(balancesBefore, balancesNow), [balancesBefore, balancesNow]);
  // さかのぼり表示中は、その時点の残高と、その1件で動いた差分を見せる
  const view = useMemo(() => {
    if (viewUpto === null || viewUpto >= visiblePosted.length) return { balances: balancesNow, diff };
    const upto = computeBalances(unit.opening, visiblePosted.slice(0, viewUpto).map((p) => p.entry), accountMap);
    const prev = computeBalances(unit.opening, visiblePosted.slice(0, Math.max(0, viewUpto - 1)).map((p) => p.entry), accountMap);
    return { balances: upto, diff: viewUpto === 0 ? new Map<string, number>() : diffBalances(prev, upto) };
  }, [viewUpto, visiblePosted, balancesNow, diff, unit.opening, accountMap]);

  // scenario.view: ledgerの結果ペイン(試算と元帳)も、さかのぼり中はその時点までの記帳で出す
  const shownPosted = viewUpto === null ? visiblePosted : visiblePosted.slice(0, viewUpto);
  // 画面のラベルとaria-valuetextで同じ言い方にする
  const rewindLabel = viewUpto === null || viewUpto >= visiblePosted.length ? "最新" : viewUpto === 0 ? "記帳前" : `${viewUpto}件目まで`;

  // 失敗の詳細(RLSの英文など)はconsoleに出し、学習者には取るべき行動だけ見せる
  const trySave = async (fn: () => Promise<void>, isAttempt: boolean) => {
    try {
      await fn();
      return null;
    } catch (e) {
      console.error(e);
      // Cookieが書けない間は再送しても失敗するだけなので持ち越さない
      if (!(e instanceof CookieBlockedError)) (isAttempt ? failedAttempt : failedProgress).current = fn;
      return e;
    }
  };
  const save = async (fn: () => Promise<void>, isAttempt = false) => {
    const retry = failedAttempt.current;
    const retryProgress = isAttempt ? failedProgress.current : null;
    failedAttempt.current = null;
    failedProgress.current = null;
    // 再開時は最後の回答が勝つので、再送を先に終えてから新しい保存を送る
    const retryFailure = retry ? await trySave(retry, true) : null;
    // 進捗の再送は回答の後に送る。回答の保存で匿名サインインした直後でも同じユーザーで書ける
    const failure = await trySave(fn, isAttempt);
    const progressFailure = retryProgress ? await trySave(retryProgress, false) : null;
    const error = failure ?? retryFailure ?? progressFailure;
    if (error) {
      setSaveError(
        error instanceof CookieBlockedError
          ? "このブラウザはCookieを保存できないため、進捗を残せません。Cookieを許可すると保存されるようになります。"
          : "保存できませんでした。このまま続けると、次の操作で保存し直します。",
      );
    } else if (!failedAttempt.current && !failedProgress.current && !staleTab.current) setSaveError(null);
  };
  const celebrate = (index = stepIndex) => {
    if (celebratedSteps.current.has(index)) return;
    celebratedSteps.current.add(index);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const big = index === unit.steps.length - 1;
    setBursts((prev) => [...prev, { id: `${index}-${Date.now()}`, big }]);
    // 最後のステップに「次へ →」は無く、パルスの終わりで戻す相手がいない
    setPulseNext(!big);
  };

  const saveProgress = (top: number) => {
    if (staleTab.current) return;
    return save(async () => {
      const last = top === unit.steps.length - 1;
      const userId = await setUnitProgress(unit.id, last ? "completed" : "started", top);
      unsavedProgress.current = !userId;
      if (userId) progressUser.current = userId;
    });
  };
  // 回答前の進捗は保存されない(Issue #214)ので、最初の回答でサインインしたら、いまの位置もそのユーザーで残す
  // 回答した時点で記録のある学習者になる。別タブのlocalStorage.clearでtutorialがpendingに戻っても初回バナーを出さない(Issue #246)
  const record = (r: GradeResult, answer: unknown) => {
    setRecordScope((scope) => (unit.id === TUTORIAL_UNIT_ID && scope !== "other" ? "tutorial" : "other"));
    let attemptUser: string | null = null;
    const attempt = async () => {
      attemptUser = await recordAttempt({ unitId: unit.id, exerciseId: `${unit.id}#${stepIndex}`, correct: r.correct, misconceptionId: r.misconception, answer });
    };
    return save(attempt, true).then(() => {
      const switched = attemptUser !== null && progressUser.current !== null && attemptUser !== progressUser.current;
      // 読み込み時にセッションが無いままsessionStorageで途中のステップに戻ったタブは、まだ誰にも進捗を書いていない(Issue #365)
      const top = Math.max(stepIndex, reached, savedStep.current);
      const unknownUser = attemptUser !== null && progressUser.current === null && top > 0;
      if (attemptUser) progressUser.current ??= attemptUser;
      if (unsavedProgress.current || switched || unknownUser) {
        savedStep.current = top;
        saveProgress(top);
      }
    });
  };

  // 条件を動かすたびに式を評価し、目標に届いた瞬間に1回だけ記録する
  const onTweakChange = (values: Record<string, number>) => {
    setParams(values);
    if (task.type !== "tweak") return;
    const r = gradeTweak(task, evaluateFormula(task.formula, values).outputs, unit.currency);
    // 達成後に値を外したら「できました」を隠す(記録と「次へ →」の有効は達成済みのまま保つ)
    if (tweakDone) {
      setResult(r.correct ? r : null);
      return;
    }
    if (r.correct) {
      tabToStatus.current = true;
      setTweakDone(true);
      setResult(r);
      record(r, values);
      answered.current.set(stepIndex, values);
      celebrate();
    }
  };

  // 正解済み(predictは回答済み)のステップを、その答えで達成状態まで戻す。answerが無いか、正解のあとに重ねた誤答なら模範解答を使う。
  // 使った答えをansweredに登録し、続きからで戻したステップも「← 前へ」→「次へ →」で達成状態に戻せるようにする(Issue #48)
  const restoreStep = (index: number, answer?: unknown) => {
    const t = unit.steps[index].task;
    answeredStep.current = index;
    if (t.type === "post") {
      // 内容の改訂でステップの種類が入れ替わると、別の種類の答えが届くので、仕訳の形でなければ模範解答で戻す(Issue #308)
      const entry = isEntry(answer, accountMap) && gradePost(t, answer as JournalEntry).correct ? (answer as JournalEntry) : t.answer;
      answered.current.set(index, entry);
      setDraft(fromJournalEntry(entry, accountMap));
      setResult(gradePost(t, entry));
    }
    if (t.type === "predict") {
      // predictは誤答でも進めるので保存値を使うが、問われた要素が揃った形でなければ模範解答で戻す(Issue #326)
      const saved = answer as EffectAnswer | undefined;
      const predicted = isObject(saved) && predictElements(t).every((el) => Object.hasOwn(CHANGE_LABELS, saved[el] as string)) ? saved : (t.answer as EffectAnswer);
      answered.current.set(index, predicted);
      setEffect(predicted);
      setResult(gradePredict(t, predicted));
    }
    if (t.type === "calc") {
      const n = gradeCalc(t, answer as number).correct ? (answer as number) : t.answer;
      answered.current.set(index, n);
      setCalcValue(String(n));
      setResult(gradeCalc(t, n));
    }
    if (t.type === "classify") {
      const saved = answer as Record<string, string> | undefined;
      const placement = saved && gradeClassify(t, saved, accountMap).correct ? saved : classifyAnswer(t, accountMap);
      answered.current.set(index, placement);
      setPlaced(placement);
      setResult(gradeClassify(t, placement, accountMap));
    }
    if (t.type === "debug") {
      const saved = answer as DebugAnswer | undefined;
      const fixed = isObject(saved) && Number.isInteger(saved.index) && isEntry(saved.entry, accountMap) && gradeDebug(t, saved).correct ? saved : t.answer;
      answered.current.set(index, fixed);
      setDebugRow(fixed.index);
      setDraft(fromJournalEntry(fixed.entry, accountMap));
      setPosted((prev) => fixDebugRow(prev, index, fixed.index, fixed.entry));
      setResult(gradeDebug(t, fixed));
    }
    if (t.type === "tweak") {
      setTweakDone(true);
      const values = tweakRestoreValues(t, answer);
      answered.current.set(index, values);
      setParams(values);
      setResult(gradeTweak(t, evaluateFormula(t.formula, values).outputs, unit.currency));
    }
  };

  // 保存済みの進捗をこのセッションの状態に取り込む。案内を押さずに「次へ →」で進んでも、正解済みのステップを達成状態で開く(Issue #282)
  const adoptResume = (from: number) => {
    const replayed = replayEntries(unit.steps, resumeSolved ? from + 1 : from);
    // 案内はステップ1にいる間は残るので、先に解いた答えがあればそちらを優先する。読み込み時点の保存に無い仕訳も帳簿に残す(Issue #185)
    setPosted((prev) => [...replayed, ...prev.filter((p) => !replayed.some((r) => r.step === p.step))].sort((a, b) => a.step - b.step));
    answered.current = new Map([...resumeAnswered.current, ...answered.current]);
    if (!answered.current.has(from)) {
      // restoreStepは誤答や答えの無いときに模範解答で戻す。tweakは模範解答が無いので達成時の値を使う
      if (resumeSolved) answered.current.set(from, resumeAnswer ?? null);
      else if (!stepAttempts.current.has(from)) {
        stepAttempts.current.set(from, resumeWrong);
        if (resumeAnswer !== undefined) resumeGraded.current = { step: from, key: answerKey(resumeAnswer) };
      }
    }
    // reachedは上げない。歩いて進む経路なので、各ステップの達成で「次へ →」を判定する
    resumeAdopted.current = true;
  };

  // 最後に採点した誤答とその結果を戻す。押し直しを同じ答えと判定し、「さっきと同じ答えです」を結果の横に出すため
  const restoreGraded = (t: Task, key: string) => {
    if (t.type !== "post" && t.type !== "calc" && t.type !== "classify" && t.type !== "debug") return;
    gradedAnswer.current = key;
    const graded = JSON.parse(key);
    if (t.type === "post") {
      setGradedEntry(graded);
      setResult(gradePost(t, graded, accountMap, unit.kind));
    }
    if (t.type === "calc") setResult(gradeCalc(t, graded));
    if (t.type === "classify") {
      setGradedPlaced(graded);
      setResult(gradeClassify(t, graded, accountMap));
    }
    if (t.type === "debug") {
      setGradedEntry(graded.index === t.answer.index ? graded.entry : null);
      setResult(gradeDebug(t, graded, accountMap, unit.kind));
    }
  };

  // DBの「続きから」では入力欄が空なので、採点した誤答を入力欄にも戻してから結果を戻す。空の入力に前回の説明だけが付かないように(Issue #460)
  const restoreResumeGraded = (t: Task, key: string) => {
    const graded = JSON.parse(key);
    if (t.type === "post") {
      if (!isEntry(graded, accountMap)) return;
      setDraft(fromJournalEntry(graded, accountMap));
    }
    if (t.type === "calc") {
      if (typeof graded !== "number") return;
      setCalcValue(String(graded));
    }
    if (t.type === "classify") {
      const boxIds = classifyBoard(t, accountMap).boxes.map((b) => b.id);
      if (!isObject(graded) || !Object.values(graded).every((v) => typeof v === "string" && boxIds.includes(v))) return;
      setPlaced(graded as Record<string, string>);
    }
    if (t.type === "debug") {
      if (!isObject(graded) || !Number.isInteger(graded.index) || !isEntry(graded.entry, accountMap)) return;
      setDebugRow(graded.index as number);
      setDraft(fromJournalEntry(graded.entry as JournalEntry, accountMap));
    }
    restoreGraded(t, key);
  };

  // saveReached = falseは未完了に戻した直後。DBは戻し終えているので、戻す前の到達位置で上書きしない
  const goTo = (index: number, saveReached = true) => {
    const target = unit.steps[index];
    // ツアーはステップ1からの台本なので、案内と同じくツアー中は取り込まない
    if (!tourActive && resumeStep !== null && !resumeAdopted.current && index > 0) adoptResume(resumeStep);
    setStepIndex(index);
    setDraft(emptyEntry());
    setGradedEntry(null);
    setEffect({});
    setPlaced({});
    setCalcValue("");
    setCalcError(null);
    setDebugRow(null);
    debugDrafts.current.clear();
    setParams({});
    setResult(null);
    setRevealed(false);
    stepAttempts.current.set(stepIndex, attempts);
    setAttempts(stepAttempts.current.get(index) ?? 0);
    setShowHint(false);
    setTweakDone(false);
    tabToStatus.current = false;
    // 祝福の札は「次へ進める」案内なので、進んだ先のステップに残さない
    setBursts([]);
    setPulseNext(false);
    answeredStep.current = null;
    gradedAnswer.current = null;
    setRepeated(0);
    setViewUpto(null);
    setPane("guide");
    // observeの仕訳はステップに入った時点で自動的に記帳する。debugの仕訳も、誤りを含んだまま記帳済みとして積む
    const entered = enteredEntries(unit.steps, index);
    if (entered.length > 0) setPosted((prev) => (prev.some((p) => p.step === index) ? prev : [...prev, ...entered]));
    const sessionAnswer = answered.current.get(index);
    if (sessionAnswer !== undefined) restoreStep(index, sessionAnswer);
    else if (resumeGraded.current?.step === index) {
      // 同じタブで離れて戻ったときと同じく、1回だけ使う
      restoreResumeGraded(target.task, resumeGraded.current.key);
      resumeGraded.current = null;
    }
    if (!saveReached) return;
    const top = Math.max(index, reached, savedStep.current);
    setReached(Math.max(index, reached));
    savedStep.current = top;
    saveProgress(top);
  };

  // 「次へ」「前へ」の後はTabが新しいステップから続くよう、見出しへ移す。ツアー中は続きの操作が吹き出しにあるので動かさない
  const stepTo = (index: number) => {
    flushSync(() => goTo(index));
    // PCのワークスペースはステップをまたいで同じ要素のままスクロールするので、前のステップの位置を持ち越さない(Issue #978)
    if (workPane.current) workPane.current.scrollTop = 0;
    // observeには正解の瞬間が無いので、最後のステップがobserveの単元は着いた時点を完了の祝福にする(続きからの復元では出さない)
    if (index === unit.steps.length - 1 && unit.steps[index].task.type === "observe") celebrate(index);
    if (!tourActive) stepHeading.current?.focus();
  };

  // 再開するステップを正解済みなら、その答えで達成状態まで戻す(離脱前の「できました」を保つ)。取り込みと復元はgoToが行う
  const resume = () => {
    if (resumeStep === null) return;
    goTo(resumeStep);
    setReached(resumeStep);
    setResumeStep(null);
  };

  // 完了した単元を未完了に戻したあと、この画面もステップ1から未回答にする(Issue #492)。DBはResetUnitDialogが戻し終えている
  const restart = () => {
    setPosted(initialPosted(unit.steps));
    answered.current.clear();
    celebratedSteps.current.clear();
    resumeAdopted.current = true;
    resumeGraded.current = null;
    setResumeStep(null);
    savedStep.current = 0;
    goTo(0, false);
    // goToは離れるステップの誤答回数を控えるので、そのあとで消す
    stepAttempts.current.clear();
    setAttempts(0);
    setReached(0);
  };
  const [resetOpen, setResetOpen] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- DBの進捗が届いてから控えを捨てる
    if (sessionOutdated) restart();
    // 控えが古いと分かったときに1回だけ行う
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionOutdated]);

  const stopSaving = (message: string) => {
    staleTab.current = true;
    failedProgress.current = null;
    try {
      window.sessionStorage.removeItem(unitSessionKey(unit.id));
    } catch {
      // sessionStorageを使えないブラウザには控えも無い
    }
    setSaveError(message);
  };

  useEffect(
    () =>
      onUnitResetElsewhere((id) => {
        if (id !== unit.id) return;
        stopSaving("別のタブでこの単元を未完了に戻したため、このタブの進捗は保存しません。ページを再読み込みすると、ステップ1から始まります。");
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- stopSavingはrefとsetStateだけを使う
    [unit.id],
  );

  // DBの進捗が届いた時点で案内の「続きから」と同じことをする。同じタブではsessionStorageの復元が先に効き、resumeStepは立たない
  useEffect(() => {
    if (!autoResume || resumeStep === null || tourActive || stepIndex !== 0) return;
    // ?tour=1と同じく一度きりの指示。残すとreloadのたびに前回のステップへ飛ぶ
    const url = new URL(window.location.href);
    url.searchParams.delete("resume");
    window.history.replaceState(null, "", url);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- resumeStepはDBの進捗が届いてから立つ
    resume();
    // resumeStepが届いたときに1回だけ行う
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoResume, resumeStep]);

  // 進捗が届く前に「次へ →」で先へ進んでいると、goToでの取り込みが済んでいない。届いた時点で取り込み、表示中のステップも戻す(Issue #431)
  useEffect(() => {
    if (resumeStep === null || tourActive || stepIndex === 0 || resumeAdopted.current) return;
    adoptResume(resumeStep);
    // このステップで答えていれば(answeredStepが立つ)その結果を残す
    if (answeredStep.current === stepIndex) return;
    const answer = answered.current.get(stepIndex);
    if (answer !== undefined) restoreStep(stepIndex, answer);
    else if (resumeGraded.current?.step === stepIndex) {
      restoreResumeGraded(step.task, resumeGraded.current.key);
      resumeGraded.current = null;
    }
    // resumeStepが届いたときに1回だけ行う
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resumeStep]);

  // 控えから戻したタブでも、別のタブで達成したステップは達成状態で開く。このタブの答えがあればそちらを残す(Issue #701)
  useEffect(() => {
    if (!solvedElsewhere || staleTab.current) return;
    const added = [...solvedElsewhere].filter(([i]) => !answered.current.has(i));
    if (added.length === 0) return;
    added.forEach(([i, a]) => answered.current.set(i, a));
    const steps = new Set(added.map(([i]) => i));
    const replayed = replayEntries(unit.steps, unit.steps.length).filter((p) => steps.has(p.step));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- DBの進捗が届いてから取り込む
    setPosted((prev) => [...prev, ...replayed.filter((r) => !prev.some((p) => p.step === r.step))].sort((a, b) => a.step - b.step));
    if (steps.has(stepIndex) && answeredStep.current !== stepIndex) restoreStep(stepIndex, answered.current.get(stepIndex));
    // DBの進捗が届いたときに1回だけ行う
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [solvedElsewhere]);

  // トップの「続きから」は最後の位置を開く(Issue #375)。控えより別のタブで先へ進んでいれば、そこへ移す。答えは上のeffectで取り込み済み(Issue #913)
  useEffect(() => {
    if (!autoResume || savedElsewhere === null || tourActive || staleTab.current) return;
    const url = new URL(window.location.href);
    url.searchParams.delete("resume");
    window.history.replaceState(null, "", url);
    if (savedElsewhere > stepIndex) goTo(savedElsewhere);
    // DBの進捗が届いたときに1回だけ行う
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoResume, savedElsewhere]);

  // サーバー描画はステップ1なので、復元はマウント後に行う。チュートリアルはツアーがステップ1からの台本なので戻さない
  /* eslint-disable react-hooks/set-state-in-effect -- sessionStorageはマウント後にしか読めない */
  useEffect(() => {
    const s = isTutorialUnit ? null : readSession(unit.id, unit.steps.length, accountMap);
    if (s) {
      // 何もしていないステップ1の状態しか無ければ、DBの進捗の「続きから」を出す
      restoredSession.current = s.stepIndex > 0 || s.reached > 0 || s.answered.length > 0;
      answered.current = new Map(s.answered);
      knownResetAt.current = s.resetAt;
      stepAttempts.current = new Map(s.stepAttempts);
      setStepIndex(s.stepIndex);
      setReached(s.reached);
      setPosted(s.posted);
      setAttempts(s.attempts);
      const answer = answered.current.get(s.stepIndex);
      if (answer !== undefined) restoreStep(s.stepIndex, answer);
      else {
        const t = unit.steps[s.stepIndex].task;
        // 選択肢に無い予想や箱に無い配置は、画面に出ないまま採点されるので未選択・未配置に戻す(Issue #335)
        const boxIds = t.type === "classify" ? classifyBoard(t, accountMap).boxes.map((b) => b.id) : [];
        // 再読み込みでは入力中の欄にblurが起きず、カンマ整形前の値が保存されている(Issue #735)
        const format = (lines: EditableLine[]) =>
          lines.map((l) => {
            const p = parseAmount(l.amount, false, unit.currency);
            return "value" in p ? { ...l, amount: formatAmount(p.value) } : l;
          });
        setDraft({ debit: format(s.draft.debit), credit: format(s.draft.credit) });
        setEffect(Object.fromEntries(Object.entries(s.effect).filter(([, v]) => typeof v === "string" && Object.hasOwn(CHANGE_LABELS, v))));
        setPlaced(Object.fromEntries(Object.entries(s.placed).filter(([, v]) => typeof v === "string" && boxIds.includes(v))));
        setCalcValue(s.calcValue);
        setParams(s.params);
        setDebugRow(s.debugRow ?? null);
        if (s.gradedAnswer) restoreGraded(t, s.gradedAnswer);
      }
    }
    setSessionLoaded(true);
    // マウント時に1回だけ読む
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */
  // 読む前に書くと、StrictModeの2回目のマウントや復元前の描画が空の状態で上書きしてしまう
  useEffect(() => {
    if (!sessionLoaded || isTutorialUnit || staleTab.current) return;
    const snapshot: SessionSnapshot = {
      stepIndex,
      reached,
      posted: posted.filter((p) => p.memo !== FREE_POST_MEMO),
      draft,
      effect,
      placed,
      calcValue,
      params,
      attempts,
      answered: [...answered.current],
      stepAttempts: [...stepAttempts.current],
      gradedAnswer: answered.current.has(stepIndex) ? null : gradedAnswer.current,
      debugRow,
      resetAt: knownResetAt.current,
    };
    try {
      window.sessionStorage.setItem(unitSessionKey(unit.id), JSON.stringify(snapshot));
    } catch {
      // 保存できないブラウザでは従来どおりDBの「続きから」だけで再開する
    }
    // answered・gradedAnswerはrefなので、採点のたびに書き直すためgradedResultとtweakDoneを依存に入れる
  }, [sessionLoaded, isTutorialUnit, unit.id, stepIndex, reached, posted, draft, effect, placed, calcValue, params, debugRow, attempts, gradedResult, tweakDone]);

  const entryDraft = toJournalEntry(draft, accounts, unit.currency);

  // 問題文の金額を仕訳帳の金額欄に入れる(Issue #7)。フォーカス中の金額欄のカーソル位置に挿入し、
  // どこにもフォーカスが無ければ最初の空の金額欄に入れる。空の欄が無ければ何もしない
  const insertAmount = (digits: string) => {
    const active = document.activeElement;
    let target: { side: Side; index: number; start: number; end: number } | undefined;
    // 直前の挿入でこちらがフォーカスを当てただけの欄は、学習者が選んだ欄として扱わない(Issue #210)
    if (active instanceof HTMLInputElement && active.dataset.amountField && active !== autoFocusedAmount.current) {
      const [side, index] = active.dataset.amountField.split("-");
      const start = active.selectionStart ?? active.value.length;
      target = { side: side as Side, index: Number(index), start, end: active.selectionEnd ?? start };
    } else {
      for (const side of ["debit", "credit"] as const) {
        const index = draft[side].findIndex((l) => l.amount.trim() === "");
        if (index >= 0) {
          target = { side, index, start: 0, end: 0 };
          break;
        }
      }
    }
    if (!target) return;
    const { side, index, start, end } = target;
    const lines = draft[side].map((l, i) => (i === index ? { ...l, amount: l.amount.slice(0, start) + digits + l.amount.slice(end) } : l));
    amountCaret.current = { field: `${side}-${index}`, pos: start + digits.length };
    setDraft({ ...draft, [side]: lines });
    // スマホ幅では金額欄が隠れたままだと、入ったことが画面に出ない(Issue #147)
    setPane("work");
  };
  useEffect(() => {
    const caret = amountCaret.current;
    if (!caret) return;
    amountCaret.current = null;
    const input = document.querySelector<HTMLInputElement>(`[data-amount-field="${caret.field}"]`);
    if (!input) return;
    input.focus();
    input.setSelectionRange(caret.pos, caret.pos);
    autoFocusedAmount.current = input;
    // 学習者が欄を押す・打つ・離れたら、以後はその欄のカーソル位置に挿入する(Issue #7)
    const controller = new AbortController();
    const release = () => {
      if (autoFocusedAmount.current === input) autoFocusedAmount.current = null;
      controller.abort();
    };
    for (const type of ["pointerdown", "keydown", "blur"]) input.addEventListener(type, release, { signal: controller.signal });
  }, [draft]);
  const draftHasBothSides = entryDraft.debit.length > 0 && entryDraft.credit.length > 0;
  const incompleteLines = [...draft.debit, ...draft.credit].filter((l) => isIncompleteLine(l, accounts, unit.currency));
  const draftIncomplete = incompleteLines.length > 0;
  // 科目も金額も埋まっていて金額の書き方だけが違う行に「途中の行」「行を削除」と言うと、空いた欄を探させてしまう(Issue #414)
  // 科目名が一覧のどれにも当たらない行も同じで、直すのは科目欄だと伝える(Issue #757)。
  // 「当座」のように候補が出る途中の名前は欄が「科目を選んでください」と言うので、従来の「入力が途中」の文のまま(Issue #97)
  const allFilled = incompleteLines.every(
    (l) => l.amount.trim() && (findAccountByName(l.accountName, accounts) || (l.accountName.trim() && !accounts.some((a) => matchesAccountQuery(a, l.accountName)))),
  );
  const accountsOk = incompleteLines.every((l) => findAccountByName(l.accountName, accounts));
  const amountsOk = incompleteLines.every((l) => !("reason" in parseAmount(l.amount, false, unit.currency)));
  const draftReady = draftHasBothSides && !draftIncomplete;
  // 何か入れたのに記帳できないとき、足りない側か途中の行を伝える(ボタンが無言で無効のままにならないように。Issue #43, #71)
  const missingSides = [entryDraft.debit.length === 0 && "借方", entryDraft.credit.length === 0 && "貸方"].filter(Boolean);
  const touched = [...draft.debit, ...draft.credit].some((l) => l.accountName.trim() || l.amount.trim());
  // 未確定の行はentryDraftから落ちるので、先に見ないと入力済みの側を「足りない側」と案内してしまう(Issue #97)
  const submitVerb = task.type === "debug" ? "確認" : "記帳";
  const sideHint =
    draftReady || !touched
      ? null
      : draftIncomplete
        ? allFilled && accountsOk
          ? `金額欄の案内に沿って金額を直すと${submitVerb}できます。`
          : allFilled && amountsOk
            ? `科目欄の案内に沿って科目を選び直すと${submitVerb}できます。`
            : allFilled
              ? `科目欄と金額欄の案内に沿って直すと${submitVerb}できます。`
              : `入力が途中の行があります。科目と金額をそろえるか、その行を削除すると${submitVerb}できます。`
        : `${missingSides.join("と")}にも科目と金額を入れると${submitVerb}できます。`;
  const askedElements = task.type === "predict" ? predictElements(task) : ELEMENTS;
  const predictReady = askedElements.every((el) => effect[el]);

  useEffect(() => {
    if (!gradedResult || !focusStatus.current) return;
    focusStatus.current = false;
    statusBox.current?.focus();
  }, [gradedResult]);

  // スマホ幅では誤答の説明でパネルが画面の半分まで伸び、「(間違い)」の科目や「記帳する」がその裏に残る(Issue #180)。
  // lg以上はタブ列がdisplay: none(offsetParentがnull)で、ペインごとにスクロールするので動かさない
  useEffect(() => {
    if (!gradedResult || !revealWrong.current) return;
    revealWrong.current = false;
    const target = workPane.current?.querySelector(task.type === "classify" ? "[data-wrong]" : task.type === "debug" ? '[data-tour="task-debug"] button[type="submit"]' : '[data-tour="post-button"]');
    const bar = bottomBar.current;
    if (!target || !bar || !paneTabs.current?.offsetParent) return;
    const overlap = target.getBoundingClientRect().bottom - bar.getBoundingClientRect().top;
    if (overlap > 0) window.scrollBy({ top: overlap + 8 });
  }, [gradedResult, task.type]);

  // スマホ幅ではペインがページごとスクロールし、タブ列は上に固定される。切り替えた先のペインが固定したタブ列の下に潜らないよう、
  // ペインの先頭がタブ列の真下に来るまで戻す(Issue #169、#240)。lg以上はタブ列がdisplay: noneで何もしない
  const switchPane = (p: Pane) => {
    flushSync(() => setPane(p));
    const tabs = paneTabs.current;
    const section = document.getElementById(`pane-${p}`);
    if (!tabs?.offsetParent || !section) return;
    const hidden = tabs.getBoundingClientRect().bottom - section.getBoundingClientRect().top;
    if (hidden > 0) window.scrollBy({ top: -hidden });
  };
  const showResultPane = () => switchPane("result");

  // スマホ幅でTab(キーボードの「次へ」)で移った欄が固定したタブ列や下部バーの裏にあると、ビューポートの内側なのでブラウザはスクロールしない。
  // 誤答の説明でバーが画面の半分まで伸びたときに入力中の欄が見えなくなるので、2つの間に入るまで動かす(Issue #459)
  const revealFocused = (e: FocusEvent<HTMLElement>) => {
    const tabs = paneTabs.current;
    const bar = bottomBar.current;
    // Portalで出したポップオーバーの中身もReactのツリーではバブルしてくるが、位置決め前で画面外にあるので測らない
    if (e.target === e.currentTarget || !e.currentTarget.contains(e.target) || !tabs?.offsetParent || !bar) return;
    // タップで押したボタンのフォーカスでも動かすと、mousedownとmouseupの間にページがずれてクリックが届かない(Issue #763)
    if (!e.target.matches(":focus-visible")) return;
    const r = e.target.getBoundingClientRect();
    const below = r.bottom - bar.getBoundingClientRect().top;
    const above = tabs.getBoundingClientRect().bottom - r.top;
    if (below > 0) window.scrollBy({ top: below + 8 });
    else if (above > 0) window.scrollBy({ top: -(above + 8) });
  };

  const check = () => {
    if (answeredStep.current === stepIndex) return;
    // 答えを変えずに押し直したときは採点も記録もしない(答えを変えれば数える)
    const alreadyGraded = (answer: unknown) => {
      const key = answerKey(answer);
      if (gradedAnswer.current === key) {
        // ダブルクリックの2回目まで案内すると、1回しか答えていないのに「同じ答え」と言われる
        if (Date.now() - gradedAt.current > 500) setRepeated((n) => n + 1);
        return true;
      }
      gradedAnswer.current = key;
      gradedAt.current = Date.now();
      setRepeated(0);
      return false;
    };
    switch (task.type) {
      case "post": {
        if (!draftReady || alreadyGraded(entryDraft)) return;
        const r = gradePost(task, entryDraft, accountMap, unit.kind);
        if (r.correct) {
          focusStatus.current = true;
          answeredStep.current = stepIndex;
          answered.current.set(stepIndex, entryDraft);
        }
        setGradedEntry(entryDraft);
        setResult(r);
        setAttempts((n) => n + 1);
        record(r, entryDraft);
        if (r.correct) {
          // 「← 前へ」で戻って再記帳しても、そのステップの仕訳は1件のまま
          setPosted((prev) => (prev.some((p) => p.step === stepIndex) ? prev : [...prev, { step: stepIndex, memo: task.transaction, entry: entryDraft }]));
          setViewUpto(null);
          setPendingFlight(entryDraft);
          celebrate();
        }
        if (r.correct) showResultPane();
        else {
          revealWrong.current = true;
          setPane("work");
        }
        break;
      }
      case "debug": {
        if (debugRow === null || !draftReady) return;
        const answer: DebugAnswer = { index: debugRow, entry: entryDraft };
        if (alreadyGraded(answer)) return;
        const r = gradeDebug(task, answer, accountMap, unit.kind);
        if (r.correct) {
          focusStatus.current = true;
          answeredStep.current = stepIndex;
          answered.current.set(stepIndex, answer);
        }
        // 行の選び間違いには仕訳の比較を出さない。比べる相手の仕訳が無い
        setGradedEntry(debugRow === task.answer.index ? entryDraft : null);
        setResult(r);
        setAttempts((n) => n + 1);
        record(r, answer);
        if (r.correct) {
          setPosted((prev) => fixDebugRow(prev, stepIndex, debugRow, entryDraft));
          setViewUpto(null);
          setPendingFlight(entryDraft);
          celebrate();
          showResultPane();
        } else {
          revealWrong.current = true;
          setPane("work");
        }
        break;
      }
      case "predict": {
        if (!predictReady) return;
        const r = gradePredict(task, effect);
        focusStatus.current = true;
        answeredStep.current = stepIndex;
        answered.current.set(stepIndex, effect);
        setResult(r);
        record(r, effect);
        setPosted((prev) => (prev.some((p) => p.step === stepIndex) ? prev : [...prev, { step: stepIndex, memo: task.transaction, entry: task.entry }]));
        setViewUpto(null);
        setPendingFlight(task.entry);
        if (r.correct) celebrate();
        showResultPane();
        break;
      }
      case "calc": {
        const parsed = parseAmount(calcValue, true, unit.currency);
        if ("reason" in parsed) {
          setCalcError(parsed.reason);
          setResult(null);
          gradedAnswer.current = null;
          return;
        }
        const n = parsed.value;
        if (alreadyGraded(n)) return;
        const r = gradeCalc(task, n);
        if (r.correct) {
          focusStatus.current = true;
          answeredStep.current = stepIndex;
          answered.current.set(stepIndex, n);
        }
        setResult(r);
        setAttempts((k) => k + 1);
        record(r, n);
        if (r.correct) celebrate();
        break;
      }
      case "classify": {
        if (classifyBoard(task, accountMap).items.some((i) => !placed[i.id]) || alreadyGraded(placed)) return;
        const r = gradeClassify(task, placed, accountMap);
        if (r.correct) {
          focusStatus.current = true;
          answeredStep.current = stepIndex;
          answered.current.set(stepIndex, placed);
        }
        if (!r.correct) revealWrong.current = true;
        setGradedPlaced(placed);
        setResult(r);
        setAttempts((k) => k + 1);
        record(r, placed);
        if (r.correct) celebrate();
        break;
      }
    }
  };

  const reveal = () => {
    if (task.type === "post") setDraft(fromJournalEntry(task.answer, accountMap));
    if (task.type === "calc") {
      setCalcValue(String(task.answer));
      setCalcError(null);
    }
    if (task.type === "classify") setPlaced(classifyAnswer(task, accountMap));
    if (task.type === "debug") {
      setDebugRow(task.answer.index);
      setDraft(fromJournalEntry(task.answer.entry, accountMap));
    }
    setResult(null);
    setRevealed(true);
    // 結果の表示を消すので、同じ誤答を入れ直して押したら採点し直して説明を出す(Issue #128)
    gradedAnswer.current = null;
    setRepeated(0);
  };

  // 課題のpostステップは採点が不一致を誤解として返すが、自由記帳には採点が無いのでここで止める(Issue #42)
  const freeBalanced = computeImpact(entryDraft, accountMap).balanced;
  const canPostFreely = freeBalanced && !draftIncomplete;
  const postFreely = () => {
    if (!canPostFreely || freePostedDraft.current === draft) return;
    freePostedDraft.current = draft;
    setPosted((prev) => [...prev, { step: stepIndex, memo: FREE_POST_MEMO, entry: entryDraft }]);
    setViewUpto(null);
    markSeen("sandbox");
    setDraft(emptyEntry());
    showResultPane();
  };

  // 採点後に箱を移した科目は採点結果の表示から外し、全部移したら結果も消す(Issue #66)。件数と誤解も残りの科目で出し直す
  const result = ((): typeof gradedResult => {
    if (task.type !== "classify" || !gradedResult || gradedResult.correct) return gradedResult;
    const kept = (id: string) => placed[id] === gradedPlaced[id];
    const r = gradeClassify(task.labels ? { ...task, items: task.items?.filter((i) => kept(i.id)) } : { ...task, accounts: task.accounts?.filter(kept) }, placed, accountMap);
    return r.correct ? null : r;
  })();

  const done =
    task.type === "observe" ||
    stepIndex < reached ||
    (task.type === "tweak" && tweakDone) ||
    (task.type === "predict" && result !== null) ||
    (result?.correct ?? false);
  const hint = "hint" in task ? task.hint : undefined;
  const canReveal = attempts >= 2 && canRevealAnswer(task.type) && !result?.correct;
  const revealNote = revealed && !result ? `正解を入れました。「${task.type === "post" ? "記帳する" : "確認する"}」を押すと次へ進めます。` : null;
  const misIds = result && "misconceptions" in result ? result.misconceptions : result?.misconception ? [result.misconception] : [];
  const misList = misIds.flatMap((id) => misconceptions[id] ?? []);
  const classify = task.type === "classify" ? classifyBoard(task, accountMap) : null;
  const helpCtx: HelpContext = { taskType: task.type, postedCount: visiblePosted.length, isLast, hasHint: Boolean(hint), view: unit.view, currency: unit.currency };
  const openHelpTopic = (id: string, returnTo: HTMLElement | null) => {
    helpReturnTo.current = returnTo;
    setHelpFocus(id);
    setHelpOpen(true);
  };
  const showTarget = (topic: HelpTopic) => {
    if (topic.pane) setPane(topic.pane);
    setSpotlight(topic.target ?? null);
  };
  // 初出の案内。チュートリアル単元とツアー中は出さず、再開などで結果が出ているステップでも出さない
  const firstTime = firstTimeTopic(helpCtx);
  // 誤答の直後こそ使い方が要るので、済ませたのは正解したとき(予想はどの答えでも進める)に限る(Issue #612)
  const firstTimeDone = (task.type === "predict" ? gradedResult !== null : (gradedResult?.correct ?? false)) || tweakDone;
  const showFirstTime = firstTime !== null && !isTutorialUnit && !tourActive && !firstTimeDone && !tutorial.seen.includes(firstTime.id);
  // 課題を済ませたら、案内を閉じていなくても見た扱いにする
  useEffect(() => {
    if (firstTime && firstTimeDone) markSeen(firstTime.id);
  }, [firstTime, firstTimeDone]);

  const onTaskAmount = task.type === "post" && !result?.correct ? insertAmount : undefined;

  // min-w-0: スマホ幅(1列のgrid)で、ペインの中身のmin-content幅が列を押し広げないようにする(Issue #28)
  // relative: 中のsr-only(absolute)の基準をペインにする。無いと文書基準で置かれ、ペインの下にはみ出して文書が縦にスクロールできてしまう(Issue #280)
  const paneClass = (p: Pane) => `${pane === p ? "block" : "hidden"} lg:block relative min-h-0 min-w-0 lg:overflow-y-auto p-4`;
  // 狭い画面ではタブ列が列の名前を出すので、PCの3列でだけ見せる。名前はsectionのaria-labelで読まれるので読み上げから外す(Issue #573)
  const paneHeading = (p: Pane) => <p aria-hidden="true" className="mb-2 hidden text-xs font-medium text-muted-foreground lg:block">{PANE_LABELS[p]}</p>;

  return (
    <HelpControlsContext value={{ openTopic: openHelpTopic, hidden: tourActive, ctx: helpCtx }}>
    {/* lg未満は列を画面の高さ以上にして、中身の短いタブでも下部バーを画面の下端に付ける。
        ヘッダーの分だけ長くなっても、stickyがバーを下端へ押し上げる(Issue #657) */}
    <div className="flex min-h-dvh flex-col lg:h-[calc(100dvh-49px)] lg:min-h-0">
      <div className="flex items-center gap-3 border-b px-4 py-2 text-sm">
        <h1 className="min-w-0 font-semibold truncate">{unit.title}</h1>
        {/* 点は縮まないので、スマホ幅ではタイトルを潰し行も溢れさせる。進み具合は隣の「ステップn / N」で分かる(Issue #89) */}
        <ol className="hidden sm:flex gap-1" aria-label="ステップの進み具合" data-tour="steps">
          {unit.steps.map((s, i) => (
            <li key={i} aria-current={i === stepIndex ? "step" : undefined} className={`h-2 w-2 rounded-full forced-colors:border forced-colors:border-[CanvasText] ${i < stepIndex ? "bg-primary forced-colors:bg-[CanvasText]" : i === stepIndex ? "bg-primary/60 ring-2 ring-primary/30 forced-colors:border-[Highlight] forced-colors:bg-[Highlight]" : "bg-muted forced-colors:bg-[Canvas]"}`}>
              <span className="sr-only">{s.title}</span>
            </li>
          ))}
        </ol>
        <span className="text-muted-foreground whitespace-nowrap">
          ステップ{stepIndex + 1} / {unit.steps.length}
        </span>
        <span className="flex-1" />
        <ResetUnitDialog
          unitId={unit.id}
          unitTitle={unit.title}
          open={resetOpen}
          onOpenChange={setResetOpen}
          onReset={() => {
            // このタブで戻したreset_atは読み直すまで分からない
            knownResetAt.current = undefined;
            flushSync(restart);
          }}
          // このタブは完了の位置を持っていて、保存を続けると学習中の進捗を完了で上書きする
          onAlreadyReset={() => stopSaving("この単元は別のタブですでに未完了に戻っています。このタブの進捗は保存しません。ページを再読み込みすると、続きから始まります。")}
          focusAfterReset={() => stepHeading.current?.focus()}
        />
        <HelpDialog
          open={helpOpen}
          onOpenChange={(o) => {
            setHelpOpen(o);
            if (!o) setHelpFocus(null);
          }}
          focusTopic={helpFocus}
          returnToRef={helpReturnTo}
          ctx={helpCtx}
          stepLabel={`ステップ${stepIndex + 1}「${step.title}」`}
          onRestartTour={isTutorialUnit ? restartTour : undefined}
          unitId={unit.id}
          onShowTarget={showTarget}
        />
      </div>

      <div ref={paneTabs} className="lg:hidden sticky top-0 z-30 grid grid-cols-3 border-b bg-background text-sm" role="tablist" aria-label="ペインの切り替え">
        {PANES.map((p, i) => (
          <button
            key={p}
            type="button"
            role="tab"
            id={`tab-${p}`}
            aria-selected={pane === p}
            aria-controls={`pane-${p}`}
            tabIndex={pane === p ? 0 : -1}
            onClick={() => switchPane(p)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") switchPane(PANES[(i + 1) % PANES.length]);
              if (e.key === "ArrowLeft") switchPane(PANES[(i + PANES.length - 1) % PANES.length]);
            }}
            className={`min-h-11 ${pane === p ? "border-b-2 border-primary font-medium" : "text-muted-foreground"}`}
          >
            {PANE_LABELS[p]}
          </button>
        ))}
      </div>

      <div className="grid flex-1 min-h-0 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)_minmax(0,1fr)]">
        <section id="pane-guide" role="region" aria-label="ガイド" className={`${paneClass("guide")} @container bg-surface-guide lg:border-r`} data-tour="guide">
          {paneHeading("guide")}
          {unit.era && <p className="mb-2 text-xs text-muted-foreground">{unit.era}</p>}
          {stepIndex === 0 && unit.requires.length > 0 && (
            <p className="mb-2 text-xs text-muted-foreground">
              前提:{" "}
              {unit.requires.map((r, i) => (
                <Fragment key={r.id}>
                  {i > 0 && " / "}
                  <Link href={`/units/${r.id}`} className="underline">{r.title}</Link>
                </Fragment>
              ))}
            </p>
          )}
          <div className="mb-2 flex items-center justify-between gap-3">
            <h2 ref={stepHeading} tabIndex={-1} className={`text-lg font-semibold ${FOCUS_TARGET_CLASS}`}>{step.title}</h2>
            {step.illustration && <SpotIllustration name={step.illustration} className="w-[4.75rem] shrink-0" />}
          </div>
          {/* ツアーを抜けたあと、学ぶつもりだった単元へ戻れるようにする。チュートリアルを続ける道も残すので自動では戻さない(Issue #224) */}
          {isTutorialUnit && returnTitle && !tourActive && (
            <p className="mb-3 text-sm">
              <Link href={`/units/${returnFrom}`} className="underline">
                「{returnTitle}」へ戻る
              </Link>
            </p>
          )}
          {!isTutorialUnit &&
            recordScope !== "loading" &&
            (recordScope !== "other" || tutorial.optedIn) &&
            tutorial.status !== "done" &&
            tutorial.enabled && (
            <div className="mb-3 rounded-md border border-primary/30 bg-primary/5 p-3 text-sm flex flex-wrap items-center gap-2" role="note">
              <span className="flex-1">
                {recordScope === "none"
                  ? "初めてですか? 2分のチュートリアルで、実際に1件記帳しながら使い方を覚えられます。"
                  : "チュートリアルがまだ終わっていません。2分のツアーで、実際に1件記帳しながら使い方を確かめられます。"}
              </span>
              <Button size="sm" asChild>
                {/* skippedでもバナーは出るので、statusに頼らずツアーを始める(Issue #165) */}
                <Link href={`/units/${TUTORIAL_UNIT_ID}?tour=1&from=${encodeURIComponent(unit.id)}`}>はじめる</Link>
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  stepHeading.current?.focus();
                  updateTutorial({ status: "skipped", enabled: false });
                }}
              >
                今はしない
              </Button>
            </div>
          )}
          {/* ツアーはステップ0からの台本なので、ツアー中に再開させるとツアーと画面がずれる。
              案内は開いた直後(最初のステップ)だけ出す。自分で進み始めたら学習に集中できるよう消す */}
          {!tourActive && resumeStep !== null && stepIndex === 0 && (
            <div className="mb-3 rounded-md bg-muted/60 p-2 text-sm flex flex-wrap items-center justify-between gap-2">
              <span>{resumeCompleted ? "この単元は完了しています。" : `前回はステップ${resumeStep + 1}まで進みました。`}</span>
              <div className="ml-auto flex items-center gap-2">
                {resumeCompleted && !isTutorialUnit && (
                  <Button size="sm" variant="ghost" onClick={() => setResetOpen(true)}>
                    未完了に戻してやり直す
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    // 再開したステップの見出しを読ませるので、描画を終えてから移す
                    flushSync(resume);
                    stepHeading.current?.focus();
                  }}
                >
                  {resumeCompleted ? "最後のステップを見る" : "続きから"}
                </Button>
              </div>
            </div>
          )}
          <div className="prose prose-sm max-w-none">{narratives[stepIndex]}</div>
          <TaskBox task={task} onAmount={onTaskAmount} currency={unit.currency} />
          {hint && (
            <div className="mt-3 text-sm" data-tour="hint">
              {showHint ? (
                <p ref={hintText} tabIndex={-1} className={`rounded-md bg-hint p-2 text-hint-fg ${FOCUS_TARGET_CLASS}`}>ヒント: {hint}</p>
              ) : (
                <button
                  type="button"
                  className="underline text-muted-foreground"
                  onClick={() => {
                    flushSync(() => setShowHint(true));
                    hintText.current?.focus();
                  }}
                >
                  ヒントを見る
                </button>
              )}
            </div>
          )}
        </section>

        <section ref={workPane} id="pane-work" role="region" aria-label="ワークスペース" tabIndex={-1} onFocus={revealFocused} className={`${paneClass("work")} bg-surface-work lg:border-r space-y-4 ${FOCUS_TARGET_CLASS}`}>
          {paneHeading("work")}
          {showFirstTime && <FirstTimeNote topic={firstTime} ctx={helpCtx} onMore={(button) => openHelpTopic(firstTime.id, button)} onDismiss={() => {
            // 入力欄へ移すとスマートフォンでキーボードが開くので、ペイン自体へ移す
            workPane.current?.focus();
            markSeen(firstTime.id);
          }} />}
          <TaskReminder task={task} onAmount={onTaskAmount} currency={unit.currency} />
          {task.type === "post" && (
            <form
              className="space-y-2"
              data-tour="journal"
              onSubmit={(e) => {
                e.preventDefault();
                check();
              }}
            >
              <div className="flex items-center gap-1">
                <h3 className="text-sm font-semibold">仕訳帳に書く</h3>
                <HelpIcon topic="journal" />
              </div>
              <JournalEditor accounts={accounts} value={draft} onChange={setDraft} readOnly={result?.correct === true} showElements={unit.kind !== "history"} currency={unit.currency} />
              {!result?.correct && (
                <Button type="submit" disabled={!draftReady} data-tour="post-button" aria-describedby={sideHint ? "post-side-hint" : undefined}>
                  記帳する
                </Button>
              )}
              {!result?.correct && sideHint && (
                <p id="post-side-hint" className="text-xs text-muted-foreground">
                  {sideHint}
                </p>
              )}
            </form>
          )}
          {task.type === "predict" && (
            <div className="space-y-3" data-tour="task-predict">
              <h3 className="text-sm font-semibold">これから記帳する仕訳</h3>
              <JournalEditor accounts={accounts} value={fromJournalEntry(task.entry, accountMap)} readOnly showImpact={result !== null} showElements={unit.kind !== "history"} />
              {/* 列数はビューポートでなくペインの幅で決める(3ペインのワークスペースは約430pxで、5列だと「変わらない」が切れる) */}
              <fieldset disabled={result !== null} className="grid gap-2 grid-cols-[repeat(auto-fit,minmax(8rem,1fr))]">
                <legend className="text-sm font-semibold mb-1">記帳すると、それぞれどう動くと思いますか</legend>
                {askedElements.map((el) => (
                  <label key={el} className="text-sm space-y-1">
                    <ElementBadge element={el} />
                    <select aria-label={`${ELEMENT_LABELS[el]}の予想`} className="block h-8 w-full rounded-md border bg-background px-2 py-1 text-base md:text-sm" value={effect[el] ?? ""} onChange={(e) => setEffect({ ...effect, [el]: e.target.value as Change })}>
                      <option value="">選ぶ</option>
                      {(Object.keys(CHANGE_LABELS) as Change[]).map((c) => (
                        <option key={c} value={c}>
                          {CHANGE_LABELS[c]}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
              </fieldset>
              {result === null && (
                <Button onClick={check} disabled={!predictReady} aria-describedby={predictReady ? undefined : "predict-hint"}>
                  予想して記帳する
                </Button>
              )}
              {result === null && !predictReady && (
                <p id="predict-hint" className="text-xs text-muted-foreground">
                  {askedElements.length === ELEMENTS.length ? "5つすべて選ぶと記帳できます。動かないと思う要素は「変わらない」を選びます。" : "予想を選ぶと記帳できます。動かないと思うなら「変わらない」を選びます。"}
                </p>
              )}
            </div>
          )}
          {task.type === "tweak" && (
            <div
              data-tour="task-tweak"
              onKeyDown={(e) => {
                if (e.key !== "Tab" || e.shiftKey || !tabToStatus.current || !statusBox.current) return;
                e.preventDefault();
                tabToStatus.current = false;
                statusBox.current.focus();
              }}
            >
            <TweakPanel formula={task.formula} params={task.params} values={Object.fromEntries(task.params.map((p) => [p.id, params[p.id] ?? p.value]))} onChange={onTweakChange} goal={task.goal} currency={unit.currency} />
            </div>
          )}
          {classify && (
            <div className="space-y-2" data-tour="task-classify">
              <ClassifyBoard boxes={classify.boxes} items={classify.items} placed={placed} onChange={setPlaced} wrong={new Set(result && "wrong" in result ? result.wrong.map((w) => w.account) : [])} disabled={result?.correct === true} />
              {!result?.correct && (
                <Button onClick={check} disabled={classify.items.some((i) => !placed[i.id])}>
                  確認する
                </Button>
              )}
            </div>
          )}
          {task.type === "debug" && (
            <form
              className="space-y-3"
              data-tour="task-debug"
              onSubmit={(e) => {
                e.preventDefault();
                check();
              }}
            >
              {/* fieldsetごとdisabledにせず、radioだけを無効にする(Issue #391) */}
              <fieldset className="space-y-1">
                <legend className="mb-1 flex items-center gap-1 text-sm font-semibold">
                  誤りのある行を選ぶ
                  <HelpIcon topic="debug" />
                </legend>
                <ol className="space-y-1 text-xs">
                  {visiblePosted
                    .filter((p) => p.step === stepIndex)
                    .map((p, i) => (
                      <li key={i}>
                        <label className="flex cursor-pointer items-start gap-2 rounded border px-2 py-1 has-[:checked]:border-primary has-[:checked]:bg-primary/5">
                          <input
                            type="radio"
                            name="debug-row"
                            className="mt-0.5"
                            disabled={result?.correct === true}
                            aria-label={`${i + 1}行目: ${p.memo}`}
                            checked={debugRow === i}
                            onChange={() => {
                              if (debugRow !== null) debugDrafts.current.set(debugRow, draft);
                              setDebugRow(i);
                              setDraft(debugDrafts.current.get(i) ?? editableRow(task.entries[i], accountMap));
                              setRevealed(false);
                              // 前の行への採点結果を残すと、選び直した行への案内に読める(Issue #337)。
                              // 結果を消すので、前の行に戻して同じ答えで押しても採点し直す
                              setResult(null);
                              gradedAnswer.current = null;
                              setRepeated(0);
                            }}
                          />
                          {/* 左右の科目は出さない。写し忘れの行だけ片側が空と見えると、試算の差を読まずに解けてしまう(Issue #1102) */}
                          <span className="flex min-w-0 flex-1 gap-2">
                            <span className="min-w-0 flex-1">{p.memo}</span>
                            <span className="font-mono tabular-nums">{entryAmount(p.entry).toLocaleString("ja-JP")}</span>
                          </span>
                        </label>
                      </li>
                    ))}
                </ol>
              </fieldset>
              {debugRow === null ? (
                <p className="text-xs text-muted-foreground">行を選ぶと、その仕訳をここで直せます。</p>
              ) : (
                <div className="space-y-2">
                  <h3 className="text-sm font-semibold">{debugRow + 1}行目を直す</h3>
                  <JournalEditor accounts={accounts} value={draft} onChange={setDraft} readOnly={result?.correct === true} showElements={unit.kind !== "history"} currency={unit.currency} />
                  {!result?.correct && (
                    <Button type="submit" disabled={!draftReady} aria-describedby={sideHint ? "debug-side-hint" : undefined}>
                      確認する
                    </Button>
                  )}
                  {!result?.correct && sideHint && (
                    <p id="debug-side-hint" className="text-xs text-muted-foreground">
                      {sideHint}
                    </p>
                  )}
                </div>
              )}
            </form>
          )}
          {task.type === "calc" && (
            <form
              className="space-y-2 max-w-xs"
              data-tour="task-calc"
              onSubmit={(e) => {
                e.preventDefault();
                check();
              }}
            >
              <label className="text-sm font-semibold block">
                {task.question}
                {/* iOSのnumeric / decimalのテンキーには負号が無いので、inputModeを付けない */}
                <Input className="mt-1" value={calcValue} readOnly={result?.correct === true} onChange={(e) => {
                    setCalcValue(e.target.value);
                    setCalcError(null);
                  }}
                  aria-invalid={calcError ? true : undefined}
                  aria-describedby={calcError ? "calc-error" : undefined}
                  placeholder={`金額(${unit.currency})`}
                />
              </label>
              {!result?.correct && (
                <Button type="submit" disabled={calcValue.trim() === ""}>
                  確認する
                </Button>
              )}
              {calcError && (
                <p id="calc-error" role="status" className="text-xs text-error-fg">
                  {calcError}
                </p>
              )}
            </form>
          )}
          {task.type === "observe" && isLast && unit.view !== "none" && (
            <form
              className="space-y-2"
              data-tour="task-sandbox"
              onSubmit={(e) => {
                e.preventDefault();
                postFreely();
              }}
            >
              <h3 className="text-sm font-semibold">自由に試す</h3>
              <p className="text-xs text-muted-foreground">好きな取引を記帳して、{unit.view === "ledger" ? "結果の試算と元帳" : "結果の財務諸表"}がどう動くか確かめてみましょう。{SANDBOX_NOT_SAVED}</p>
              {/* 「仕訳帳に書く」の場所を示すの行き先。formはtask-sandboxが使っているので、エディタを包んで付ける(Issue #739) */}
              <div data-tour="journal">
                <JournalEditor accounts={accounts} value={draft} onChange={setDraft} showElements={unit.kind !== "history"} currency={unit.currency} />
              </div>
              <Button type="submit" variant="outline" disabled={!canPostFreely} aria-describedby={sideHint ? "free-side-hint" : draftReady && !freeBalanced ? "free-post-hint" : undefined}>
                記帳する
              </Button>
              {sideHint && (
                <p id="free-side-hint" className="text-xs text-muted-foreground">
                  {sideHint}
                </p>
              )}
              {draftReady && !freeBalanced && (
                <p id="free-post-hint" className="text-xs text-muted-foreground">
                  借方と貸方の合計をそろえると記帳できます。
                </p>
              )}
            </form>
          )}
          {/* 仕訳帳のタブを出さない時代は、何もしない列だと伝えないと空白の列に見える(Issue #341) */}
          {task.type === "observe" && unit.view === "none" && (
            <p className="text-sm text-muted-foreground">
              {isLast ? "このステップは読むだけです。これでこの単元は終わりです。" : "このステップは読むだけです。読み終えたら「次へ →」で進みます。"}
            </p>
          )}

          {unit.view !== "none" && (
          <Tabs defaultValue="journal">
            <TabsList data-tour="ledger">
              <TabsTrigger value="journal">仕訳帳(記帳済み)</TabsTrigger>
              <TabsTrigger value="ledger">総勘定元帳(T勘定)</TabsTrigger>
            </TabsList>
            <TabsContent value="ledger" className="pt-2">
              <LedgerTab opening={unit.opening} posted={visiblePosted} accounts={accountMap} showElements={unit.kind !== "history"} />
            </TabsContent>
            <TabsContent value="journal" className="pt-2">
            {visiblePosted.length === 0 ? (
              <p className="text-xs text-muted-foreground">まだ記帳はありません。</p>
            ) : (
              <ol className="space-y-1 text-xs">
                {visiblePosted.map((p, i) => (
                  <li key={i} className={`rounded border px-2 py-1 ${p.step === stepIndex ? "border-primary/50 bg-primary/5 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1" : ""}`}>
                    <PostedEntry posted={p} accounts={accountMap} />
                  </li>
                ))}
              </ol>
            )}
            </TabsContent>
          </Tabs>
          )}
        </section>

        <section id="pane-result" role="region" aria-label="結果" className={`${paneClass("result")} bg-surface-result`} data-tour="statements">
          {paneHeading("result")}
          {unit.era && <h2 className="mb-3 text-sm font-semibold">{unit.era}</h2>}
          {/* 覚え書きのような単式の帳簿はある時代なので、無いものを仕訳帳と結果の表に限って言う */}
          {unit.view === "none" && <p className="text-sm text-muted-foreground">この時代にはまだ仕訳帳も結果の表もありません。</p>}
          {unit.view !== "none" && visiblePosted.length > 1 && (
            <div className="mb-3 rounded-md border p-2 text-xs space-y-1" data-tour="rewind">
              <div className="flex items-center gap-1">
              <label className="flex flex-1 items-center justify-between gap-2">
                <span className="font-medium">帳簿をさかのぼる</span>
                <span className="text-muted-foreground font-mono tabular-nums">
                  {rewindLabel}
                </span>
                <input
                  ref={rewindSlider}
                  type="range"
                  min={0}
                  max={visiblePosted.length}
                  value={viewUpto ?? visiblePosted.length}
                  onChange={(e) => setViewUpto(Number(e.target.value) >= visiblePosted.length ? null : Number(e.target.value))}
                  className="flex-1 accent-primary"
                  aria-valuetext={rewindLabel}
                />
              </label>
              <HelpIcon topic="rewind" />
              </div>
              {viewUpto !== null && viewUpto < visiblePosted.length && (
                <p className="text-muted-foreground">
                  {viewUpto === 0 ? "まだ何も記帳していない状態です。" : `「${visiblePosted[viewUpto - 1].memo}」を記帳した直後の姿です。`}
                  <button
                    type="button"
                    className="ml-2 underline"
                    onClick={() => {
                      rewindSlider.current?.focus();
                      setViewUpto(null);
                    }}
                  >
                    最新に戻る
                  </button>
                </p>
              )}
            </div>
          )}
          {unit.view === "statements" && <StatementsPane accounts={accountMap} netIncomeTerm={netIncomeTerm} balanceSheetTerm={balanceSheetTerm} incomeStatementTerm={incomeStatementTerm} balances={view.balances} diff={view.diff} company={unit.company} />}
          {unit.view === "ledger" && (
            <div {...ledgerRoving} className="space-y-5 text-sm">
              <section aria-label="試算" data-tour="trial">
                <h3 className="font-semibold mb-1">
                  試算 <span className="text-xs font-normal text-muted-foreground">{unit.company}</span>
                </h3>
                <TrialBalanceTable opening={unit.opening} posted={shownPosted} accounts={accountMap} />
              </section>
              <section aria-label="元帳">
                <h3 className="font-semibold mb-1">元帳(T勘定)</h3>
                <LedgerTab opening={unit.opening} posted={shownPosted} accounts={accountMap} showElements={unit.kind !== "history"} />
              </section>
            </div>
          )}
        </section>
      </div>

      <FlyingAmounts flights={flights} onDone={(id) => setFlights((prev) => prev.filter((f) => f.id !== id))} />
      <Celebration bursts={bursts} onDone={(id) => setBursts((prev) => prev.filter((b) => b.id !== id))} />
      {spotlight && <Spotlight target={spotlight} onDone={() => setSpotlight(null)} />}
      {tourActive && (
        <TutorialTour
          key={tourKey}
          ctx={{ stepIndex, postedCount: posted.length, debit: entryDraft.debit, credit: entryDraft.credit }}
          pane={pane}
          paneLabels={PANE_LABELS}
          onExit={exitTour}
          onPane={setPane}
          onLeaveUnit={() => saveProgress(unit.steps.length - 1)}
          returnTo={returnFrom && returnTitle ? { href: `/units/${returnFrom}`, title: returnTitle } : undefined}
        />
      )}
      {/* 横向きのスマホのように低い画面では、50dvhだとタブ列と合わせて結果の表が150px前後しか残らないので上限を詰める(Issue #409) */}
      <div ref={bottomBar} className="border-t bg-background px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-sm flex flex-col gap-2 sticky bottom-0 max-h-[50dvh] [@media(max-height:500px)]:max-h-[38dvh]">
        {/* 説明が長くても操作行を押し出さないよう、スクロールするのは説明だけにする(Issue #115) */}
        {(result || revealNote || saveError || loadError) && (
          <div className="min-h-0 overflow-y-auto space-y-2 border-b pb-2">
          {revealNote && (
            <p role="status" aria-live="polite" className="rounded-md bg-hint p-3 text-hint-fg">
              {revealNote}
            </p>
          )}
          {result && (
            <div ref={statusBox} tabIndex={-1} role="status" aria-live="polite" className={`rounded-md p-3 space-y-2 focus:outline-none motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 ${result.correct ? "bg-ok text-ok-fg" : "bg-hint text-hint-fg"}`}>
              {/* 正解はアイコンと見出しを大きくして、色だけに頼らず「もう一歩」と見分けられるようにする */}
              <p className={`flex items-center gap-1.5 ${result.correct ? "text-base font-bold" : "font-semibold"}`}>
                {result.correct ? <CheckCircle2 className="size-5" aria-hidden /> : <CircleAlert className="size-4" aria-hidden />}
                {result.correct ? "できました" : "もう一歩"}
              </p>
              {!result.correct && repeated > 0 && (
                <p key={repeated} className="font-semibold motion-safe:animate-in motion-safe:fade-in">
                  さっきと同じ答えです。どこかを変えて、もう一度試してみましょう。
                </p>
              )}
              <p className="whitespace-pre-wrap">{result.feedback}</p>
              {/* 歴史の単元はページの左右で教えるので、5要素の比較表は出さない(Issue #274) */}
              {(task.type === "post" || task.type === "debug") && !result.correct && gradedEntry && unit.kind !== "history" && (
                <ImpactCompare yours={gradedEntry} expected={task.type === "post" ? task.answer : task.answer.entry} accounts={accountMap} />
              )}
              {task.type === "predict" && <PredictCompare predicted={effect} elements={askedElements} entry={task.entry} accounts={accountMap} />}
              {"wrong" in result && result.wrong.length > 0 && (
                <ul className="list-disc pl-5 space-y-0.5">
                  {result.wrong.map((w) => (
                    <li key={w.account}>{w.feedback}</li>
                  ))}
                </ul>
              )}
              {misList.map((mis) => (
                <div key={mis.id} className="border-t border-hint-fg/20 pt-2 space-y-1">
                  <p className="font-semibold">よくある思い込み: {mis.name}</p>
                  <p>{mis.description}</p>
                  <p>見方: {mis.correct}</p>
                  {mis.remediation.isLater ? (
                    <p>あとの単元「{mis.remediation.title}」で詳しく学びます</p>
                  ) : (
                    mis.remediation.id !== unit.id && (
                      <Link href={`/units/${mis.remediation.id}`} className="underline">
                        解きほぐす単元: {mis.remediation.title}
                      </Link>
                    )
                  )}
                </div>
              ))}
            </div>
          )}
          {saveError && (
            <p role="alert" className="text-error-fg">
              保存エラー: {saveError}
            </p>
          )}
          {loadError && (
            <p role="alert" className="text-error-fg">
              学習の記録を読み込めませんでした。前回の続きから始めるには、ページを再読み込みしてください。
            </p>
          )}
          </div>
        )}
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {canReveal && (
            <Button variant="ghost" size="sm" onClick={reveal}>
              答えを見る
            </Button>
          )}
          <span className="flex-1" />
          {!done && !revealNote && <span className="text-xs text-muted-foreground">課題ができると次へ進めます</span>}
          {/* 狭い幅で折り返すときも「次へ →」を右下に残すため、前後のボタンはひとまとまりで次の段の右端へ回す */}
          <div className="ml-auto flex items-center gap-2">
          {stepIndex > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                // debugは選んだ行の仕訳が最初から入っているので、元の行から変えた下書きがあるときだけ確かめる(Issue #803)
                const edited =
                  task.type === "debug"
                    ? [...debugDrafts.current, ...(debugRow === null ? [] : ([[debugRow, draft]] as const))].some(
                        ([i, d]) => JSON.stringify(d) !== JSON.stringify(editableRow(task.entries[i], accountMap)),
                      )
                    : task.type === "calc"
                      ? calcValue.trim() !== ""
                      : task.type === "tweak"
                        ? !tweakDone && task.params.some((p) => (params[p.id] ?? p.value) !== p.value)
                        : touched;
                // 金額とスライダーも仕訳と同じくgoTo()で消えるので確かめる(Issue #919)
                const what = task.type === "calc" ? "入力中の金額" : task.type === "tweak" ? "動かした条件" : "入力中の仕訳";
                if (edited && !result?.correct && !window.confirm(`${what}は消えます。前のステップに戻りますか?`)) return;
                stepTo(stepIndex - 1);
              }}
            >
              ← 前へ
            </Button>
          )}
          {!isLast ? (
            <Button
              aria-disabled={!done}
              className={done ? (pulseNext ? "animate-next-pulse" : "") : "opacity-50"}
              onAnimationEnd={() => setPulseNext(false)}
              onClick={(e) => done && !isRepeatedClick(e) && stepTo(stepIndex + 1)}
              data-tour="next-button"
            >
              次へ →
            </Button>
          ) : unit.next ? (
            <Button asChild>
              <Link href={`/units/${unit.next.id}`} onClick={(e) => isRepeatedClick(e) && e.preventDefault()}>
                次の単元: {unit.next.title} →
              </Link>
            </Button>
          ) : isTutorialUnit ? (
            <Button asChild>
              {/* ツアーの途中で進むとpendingのまま残り、次の単元で「初めてですか?」と勧めてしまう */}
              <Link
                href={`/units/${FIRST_UNIT_AFTER_TUTORIAL}`}
                onClick={(e) => {
                  if (isRepeatedClick(e)) return e.preventDefault();
                  if (tutorial.status === "pending") updateTutorial({ status: "done" });
                }}
              >
                3級パスの最初の単元へ →
              </Link>
            </Button>
          ) : (
            <Button asChild variant="outline">
              <Link href="/">トップへ戻る</Link>
            </Button>
          )}
          </div>
        </div>
      </div>
    </div>
    </HelpControlsContext>
  );
}

function TaskText({ text, onAmount, currency }: { text: string; onAmount?: (digits: string) => void; currency: string }) {
  if (!onAmount) return text;
  return splitAmounts(text, currency).map((seg, i) =>
    typeof seg === "string" ? (
      seg
    ) : (
      <button
        key={i}
        type="button"
        aria-label={`${seg.text}を仕訳帳に入れる`}
        title="押すと仕訳帳の金額欄に入ります"
        className="rounded-sm border-b border-dashed border-primary/60 px-0.5 font-medium font-mono tabular-nums text-primary hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-ring"
        // 金額欄のフォーカスを奪わない(フォーカス中の欄のカーソル位置に入れるため)
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => onAmount(seg.digits)}
      >
        {seg.text}
      </button>
    ),
  );
}

/** 仕訳1件の金額。片側が空の行でも書いてある側の額を返す */
function entryAmount(entry: JournalEntry): number {
  const sum = (lines: JournalEntry["debit"]) => lines.reduce((acc, l) => acc + l.amount, 0);
  return Math.max(sum(entry.debit), sum(entry.credit));
}

/** 記帳済みの仕訳1件。debugの写し忘れの行は片側が空になる */
function PostedEntry({ posted, accounts }: { posted: Posted; accounts: ReadonlyMap<string, GlossaryAccount> }) {
  const side = (lines: JournalEntry["debit"]) =>
    lines.length === 0 ? (
      <span className="text-muted-foreground">—</span>
    ) : (
      lines.map((l, j) => {
        const a = accounts.get(l.account);
        return (
          <span key={j} className="block">
            {a ? <AccountName account={a} /> : l.account} {l.amount.toLocaleString("ja-JP")}
          </span>
        );
      })
    );
  return (
    <>
      <div className="text-muted-foreground">{posted.memo}</div>
      <div className="grid grid-cols-2 gap-2 font-mono tabular-nums">
        <div>{side(posted.entry.debit)}</div>
        <div className="text-right">{side(posted.entry.credit)}</div>
      </div>
    </>
  );
}

/** classifyの模範解答の配置 */
function classifyAnswer(task: Extract<Task, { type: "classify" }>, accounts: ReadonlyMap<string, AccountInfo>): Record<string, string> {
  return Object.fromEntries(classifyBoard(task, accounts).items.map((i) => [i.id, i.answer]));
}

function TaskBox({ task, onAmount, currency }: { task: Task; onAmount?: (digits: string) => void; currency: string }) {
  const content = (() => {
    switch (task.type) {
      case "post":
        return { title: "この取引を仕訳して記帳しましょう", body: task.transaction };
      case "predict":
        return { title: "記帳の前に、どう動くか予想しましょう", body: task.transaction };
      case "tweak":
        return { title: "条件を動かして目標に合わせましょう", body: `${task.goal.label}を${task.goal.equals.toLocaleString("ja-JP")}${currency}にする` };
      case "classify":
        return { title: task.labels ? "項目を箱に分けましょう" : "科目を5つの箱に分けましょう", body: null };
      case "calc":
        return { title: "金額を答えましょう", body: task.question };
      case "debug":
        return { title: "誤りのある行を見つけて直しましょう", body: null };
      case "observe":
        return null;
    }
  })();
  if (!content) return null;
  return (
    <div className="mt-4 rounded-md border-l-4 border-primary bg-muted/40 p-3 text-sm">
      <div className="font-semibold">やること: {content.title}</div>
      {content.body && (
        <p className="mt-1">
          <TaskText text={content.body} onAmount={onAmount} currency={currency} />
        </p>
      )}
    </div>
  );
}

// タブ表示の幅ではガイドが隠れるので、入力しながら取引文を読めるようにする(Issue #149)。
// calcとtweakはワークスペースに同じ文が既にあるので対象にしない
function TaskReminder({ task, onAmount, currency }: { task: Task; onAmount?: (digits: string) => void; currency: string }) {
  if (task.type !== "post" && task.type !== "predict") return null;
  return (
    <p className="rounded-md border-l-4 border-primary bg-muted/40 p-2 text-sm lg:hidden">
      <TaskText text={task.transaction} onAmount={onAmount} currency={currency} />
    </p>
  );
}

function PredictCompare({ predicted, elements, entry, accounts }: { predicted: Partial<EffectAnswer>; elements: readonly Element[]; entry: JournalEntry; accounts: ReadonlyMap<string, AccountInfo> }) {
  const impact = computeImpact(entry, accounts);
  return (
    <table className="w-full text-xs">
      <thead>
        <tr className="text-muted-foreground">
          <th scope="col" className="text-left font-normal">要素</th>
          <th scope="col" className="text-right font-normal">あなたの予想</th>
          <th scope="col" className="text-right font-normal">実際</th>
        </tr>
      </thead>
      <tbody>
        {elements.map((el) => {
          const actual = toChange(el === "equity" ? impact.equityTotal : impact[el]);
          const differs = predicted[el] !== actual;
          return (
            <tr key={el} className={differs ? DIFF_ROW_CLASS : ""}>
              <td className="py-0.5"><DiffMark differs={differs} /><ElementBadge element={el} size="xs" /></td>
              <td className="text-right">{predicted[el] ? CHANGE_LABELS[predicted[el]] : "—"}</td>
              <td className="text-right">{CHANGE_LABELS[actual]}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
